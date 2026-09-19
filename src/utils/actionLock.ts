// Механизм Action Lock для предотвращения Race Conditions при частых кликах и асинхронных мутациях
class ActionLockManager {
  private lockedKeys = new Set<string>();

  /**
   * Пытается захватить блокировку для действия.
   * @param key Идентификатор действия (по умолчанию 'global_action')
   * @param cooldownMs Время блокировки в миллисекундах (по умолчанию 350 мс)
   * @returns true, если блокировка успешно захвачена; false, если действие уже выполняется
   */
  tryAcquire(key = 'global_action', cooldownMs = 350): boolean {
    if (this.lockedKeys.has(key)) {
      return false;
    }
    this.lockedKeys.add(key);
    setTimeout(() => {
      this.lockedKeys.delete(key);
    }, cooldownMs);
    return true;
  }

  isLocked(key = 'global_action'): boolean {
    return this.lockedKeys.has(key);
  }

  release(key = 'global_action'): void {
    this.lockedKeys.delete(key);
  }
}

export const actionLock = new ActionLockManager();

export const tryAcquireActionLock = (cooldownMs = 350, key = 'global_action'): boolean => {
  return actionLock.tryAcquire(key, cooldownMs);
};
