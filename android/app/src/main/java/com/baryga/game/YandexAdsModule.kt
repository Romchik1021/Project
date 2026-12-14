package com.baryga.game

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.yandex.mobile.ads.common.AdError
import com.yandex.mobile.ads.common.AdRequest
import com.yandex.mobile.ads.common.AdRequestError
import com.yandex.mobile.ads.common.ImpressionData
import com.yandex.mobile.ads.rewarded.Reward
import com.yandex.mobile.ads.rewarded.RewardedAd
import com.yandex.mobile.ads.rewarded.RewardedAdEventListener
import com.yandex.mobile.ads.rewarded.RewardedAdLoadListener
import com.yandex.mobile.ads.rewarded.RewardedAdLoader

/**
 * Нативный мост для rewarded-рекламы Яндекса.
 *
 * JS присылает { type: 'SHOW_REWARDED', placement, requestId }, модуль показывает ролик
 * и резолвит промис только после onRewarded. При закрытии без награды — reject.
 */
class YandexAdsModule(private val appContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(appContext) {

    private val tag = "YandexAds"

    private val uiHandler = Handler(Looper.getMainLooper())
    private var loader: RewardedAdLoader? = null
    private val loaded = mutableMapOf<String, RewardedAd>()
    private val loading = mutableSetOf<String>()
    private val loadWaiters = mutableMapOf<String, MutableList<Promise>>()
    private val pendingShows = mutableMapOf<String, Promise>()
    private val showing = mutableSetOf<String>()

    override fun getName(): String = "YandexAds"

    private fun adUnitId(placement: String): String? = when (placement) {
        "energy" -> "R-M-20514138-1"
        "turbo" -> "R-M-20514138-2"
        else -> null
    }

    private fun onUi(block: () -> Unit) {
        uiHandler.post(block)
    }

    private fun ensureLoader(): RewardedAdLoader {
        return loader ?: RewardedAdLoader(appContext).also { loader = it }
    }

    private fun startLoad(placement: String) {
        val unitId = adUnitId(placement) ?: return
        if (loading.contains(placement)) return
        loading.add(placement)
        Log.d(tag, "load $placement ($unitId)")

        ensureLoader().loadAd(
            AdRequest.Builder(unitId).build(),
            object : RewardedAdLoadListener {
                override fun onAdLoaded(ad: RewardedAd) {
                    loading.remove(placement)
                    Log.d(tag, "loaded $placement")
                    loadWaiters.remove(placement)?.forEach { it.resolve(true) }

                    val pending = pendingShows.remove(placement)
                    if (pending != null) {
                        showAd(placement, ad, pending)
                    } else {
                        loaded[placement] = ad
                    }
                }

                override fun onAdFailedToLoad(error: AdRequestError) {
                    loading.remove(placement)
                    val message = error.toString()
                    Log.w(tag, "load failed $placement: $message")
                    loadWaiters.remove(placement)?.forEach { it.reject("E_LOAD", message) }
                    pendingShows.remove(placement)?.reject("E_LOAD", message)
                }
            }
        )
    }

    @ReactMethod
    fun loadRewarded(placement: String, promise: Promise) {
        onUi {
            if (adUnitId(placement) == null) {
                promise.reject("E_PLACEMENT", "Unknown placement: $placement")
                return@onUi
            }
            if (loaded.containsKey(placement)) {
                promise.resolve(true)
                return@onUi
            }
            loadWaiters.getOrPut(placement) { mutableListOf() }.add(promise)
            startLoad(placement)
        }
    }

    @ReactMethod
    fun showRewarded(placement: String, promise: Promise) {
        onUi {
            if (adUnitId(placement) == null) {
                promise.reject("E_PLACEMENT", "Unknown placement: $placement")
                return@onUi
            }
            if (appContext.currentActivity == null) {
                promise.reject("E_ACTIVITY", "No current activity")
                return@onUi
            }
            Log.d(tag, "show requested $placement")

            // Один показ на placement за раз: иначе второй запрос перезаписывал
            // pendingShows и первый Promise зависал без награды/ошибки.
            if (showing.contains(placement) || pendingShows.containsKey(placement)) {
                promise.reject("E_BUSY", "Rewarded ad is already loading or showing for $placement")
                return@onUi
            }

            val ad = loaded.remove(placement)
            if (ad != null) {
                showAd(placement, ad, promise)
            } else {
                pendingShows[placement] = promise
                startLoad(placement)
            }
        }
    }

    private fun showAd(placement: String, ad: RewardedAd, promise: Promise) {
        val activity: Activity? = appContext.currentActivity
        if (activity == null) {
            promise.reject("E_ACTIVITY", "No current activity")
            return
        }
        showing.add(placement)

        var rewarded = false
        var settled = false

        ad.setAdEventListener(object : RewardedAdEventListener {
            override fun onAdShown() {
                Log.d(tag, "shown $placement")
            }

            override fun onAdFailedToShow(error: AdError) {
                Log.w(tag, "show failed $placement: ${error}")
                if (!settled) {
                    settled = true
                    promise.reject("E_SHOW", error.toString())
                }
                showing.remove(placement)
                ad.setAdEventListener(null)
                startLoad(placement)
            }

            override fun onAdDismissed() {
                Log.d(tag, "dismissed $placement rewarded=$rewarded")
                if (rewarded) {
                    if (!settled) {
                        settled = true
                        promise.resolve(true)
                    }
                    showing.remove(placement)
                    ad.setAdEventListener(null)
                    startLoad(placement)
                } else {
                    // Даём SDK короткое окно на поздний onRewarded после закрытия.
                    uiHandler.postDelayed({
                        showing.remove(placement)
                        if (!settled) {
                            settled = true
                            if (rewarded) {
                                promise.resolve(true)
                            } else {
                                promise.reject("E_DISMISSED", "Ad dismissed without reward")
                            }
                        }
                        ad.setAdEventListener(null)
                        startLoad(placement)
                    }, 400)
                }
            }

            override fun onAdClicked() {}

            override fun onAdImpression(impressionData: ImpressionData?) {}

            override fun onRewarded(reward: Reward) {
                Log.d(tag, "rewarded $placement (waiting for dismiss)")
                rewarded = true
            }
        })

        try {
            ad.show(activity)
        } catch (t: Throwable) {
            if (!settled) {
                settled = true
                promise.reject("E_SHOW", t.message ?: "Failed to show ad")
            }
            showing.remove(placement)
            ad.setAdEventListener(null)
            startLoad(placement)
        }
    }
}
