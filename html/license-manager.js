'use strict';

/**
 * LicenseManager — facade para el renderer de apps Electron SUYOKA.
 *
 * Delegan en window.suyoka.license (IPC hacia el proceso MAIN, que usa
 * el SDK real de license.naira-studio.com/SDK/electron/license-manager.js).
 *
 * API asincrona (promesas). Mantiene compatibilidad con el nombre global
 * LicenseManager usado por html/app.js.
 */

const LicenseManager = {
  appId: null,
  appName: null,

  /** Configura el identificador de la app (llamado antes de usar cualquier metodo). */
  config(appId, appName) {
    this.appId = appId;
    this.appName = appName;
  },

  /** Activa una clave de licencia contra el servidor de licencias. */
  async activate(rawKey) {
    if (!rawKey || String(rawKey).trim().length < 10) {
      return { success: false, error: 'Ingresa un código de licencia válido.' };
    }
    const result = await window.suyoka.license.activate(String(rawKey).trim());
    if (result.success) {
      return { success: true, valid: true, entitlements: result.entitlements || [] };
    }
    return { success: false, error: result.error || 'Error activando la licencia.' };
  },

  /** Valida la licencia actual (offline primero, online si hay red). */
  async validate() {
    const result = await window.suyoka.license.validate();
    return {
      valid: result.valid === true,
      error: result.valid === true ? null : (result.reason || 'Licencia no válida.'),
      features: result.features || [],
      source: result.source || 'unknown',
    };
  },

  /** Estado de licencia offline (sin red). */
  async statusOffline() {
    return await window.suyoka.license.statusOffline();
  },

  /** Devuelve el token guardado (si existe). */
  async getToken() {
    const result = await window.suyoka.license.getToken();
    return result && result.token ? result.token : null;
  },

  /** Lista de licencias "activas" para renderizar en UI (compatibilidad legacy). */
  async getLicenses() {
    const status = await this.statusOffline();
    if (!status.valid) return [];
    return [{
      key: 'ACTIVADA',
      appName: this.appName || 'App',
      type: 'perpetual',
      activatedAt: new Date().toISOString(),
      expiresAt: status.updatesUntil || null,
      status: 'active',
      deviceId: 'device',
    }];
  },

  /** Comprueba si una licencia esta expirada. */
  isExpired(license) {
    if (!license || !license.expiresAt) return false;
    return new Date(license.expiresAt) < new Date();
  },

  /** Revoca/no-op (el servidor gestiona la revocacion). */
  async revoke() {
    return { success: true };
  },
};

window.LicenseManager = LicenseManager;
