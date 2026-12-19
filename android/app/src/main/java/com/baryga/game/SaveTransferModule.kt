package com.baryga.game

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import android.util.Base64
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Нативный мост для переноса сохранения файлом.
 *
 * Экспорт: системный ACTION_CREATE_DOCUMENT, без доступа ко всей памяти.
 * Импорт: системный ACTION_OPEN_DOCUMENT, содержимое возвращается в JS в base64.
 */
class SaveTransferModule(private val appContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(appContext), ActivityEventListener {

    private var exportPromise: Promise? = null
    private var exportText: String? = null
    private var importPromise: Promise? = null
    private val isBusy: Boolean
        get() = exportPromise != null || importPromise != null

    init {
        appContext.addActivityEventListener(this)
    }

    override fun getName(): String = "SaveTransfer"

    @ReactMethod
    fun exportText(text: String, filename: String, promise: Promise) {
        val activity = reactApplicationContext.currentActivity
        if (activity == null) {
            promise.reject("no_activity", "Нет активного экрана приложения")
            return
        }
        if (isBusy) {
            promise.reject("busy", "Другая операция с файлом уже выполняется.")
            return
        }

        val safeName = filename
            .replace(Regex("[\\\\/:*?\"<>|]"), "_")
            .ifBlank { "baryga-save.baryga" }
        val finalName = if (safeName.endsWith(".baryga")) safeName else "$safeName.baryga"

        exportPromise = promise
        exportText = text

        val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "application/octet-stream"
            putExtra(Intent.EXTRA_TITLE, finalName)
            addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
        }

        try {
            activity.startActivityForResult(intent, REQUEST_EXPORT)
        } catch (e: Exception) {
            exportPromise = null
            exportText = null
            promise.reject("export_failed", e.message ?: "Не удалось открыть сохранение файла")
        }
    }

    @ReactMethod
    fun importText(promise: Promise) {
        val activity = reactApplicationContext.currentActivity
        if (activity == null) {
            promise.reject("no_activity", "Нет активного экрана приложения")
            return
        }
        if (isBusy) {
            promise.reject("busy", "Другая операция с файлом уже выполняется.")
            return
        }

        importPromise = promise
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "*/*"
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }

        try {
            activity.startActivityForResult(intent, REQUEST_IMPORT)
        } catch (e: Exception) {
            importPromise = null
            promise.reject("import_failed", e.message ?: "Не удалось открыть выбор файла")
        }
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQUEST_EXPORT) {
            val promise = exportPromise ?: return
            val text = exportText
            exportPromise = null
            exportText = null

            if (resultCode != Activity.RESULT_OK || data?.data == null) {
                promise.reject("cancelled", "Сохранение отменено")
                return
            }
            val uri = data.data as Uri
            try {
                val bytes = (text ?: "").toByteArray(Charsets.UTF_8)
                appContext.contentResolver.openOutputStream(uri, "wt")?.use { stream ->
                    stream.write(bytes)
                    stream.flush()
                } ?: throw IllegalStateException("Не удалось открыть файл для записи")
                promise.resolve(uri.toString())
            } catch (e: Exception) {
                promise.reject("write_failed", e.message ?: "Не удалось записать файл")
            }
            return
        }

        if (requestCode == REQUEST_IMPORT) {
            val promise = importPromise ?: return
            importPromise = null

            if (resultCode != Activity.RESULT_OK || data?.data == null) {
                promise.reject("cancelled", "Выбор файла отменён")
                return
            }
            val uri = data.data as Uri
            try {
                val bytes = appContext.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                    ?: throw IllegalStateException("Не удалось открыть файл")
                if (bytes.size > MAX_FILE_BYTES) {
                    promise.reject("too_large", "Файл слишком большой")
                    return
                }
                val result = Arguments.createMap().apply {
                    putString("base64", Base64.encodeToString(bytes, Base64.NO_WRAP))
                    putString("filename", displayName(uri))
                }
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("read_failed", e.message ?: "Не удалось прочитать файл")
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        // Не используется: файловые диалоги возвращаются через onActivityResult.
    }

    private fun displayName(uri: Uri): String {
        return try {
            appContext.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
                ?.use { cursor ->
                    if (cursor.moveToFirst()) cursor.getString(0) else null
                } ?: "baryga-save.baryga"
        } catch (_: Exception) {
            "baryga-save.baryga"
        }
    }

    companion object {
        private const val REQUEST_EXPORT = 4711
        private const val REQUEST_IMPORT = 4712
        private const val MAX_FILE_BYTES = 8 * 1024 * 1024
    }
}
