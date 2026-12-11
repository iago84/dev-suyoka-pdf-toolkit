const APP_CONFIG = { appName: 'SUYOKA PDF Toolkit', version: '1.0.0' };
let selectedPdfFiles = [];

document.addEventListener('DOMContentLoaded', async () => {
    LicenseManager.config('suyoka-pdf-toolkit', 'SUYOKA PDF Toolkit');
    await initLicenseSection();
    setupToolEvents();
});

function setupToolEvents() {
    const tool = document.getElementById('pdf-tool');
    const pageRange = document.getElementById('page-range');
    if (tool) tool.addEventListener('change', () => {});
    if (pageRange) pageRange.addEventListener('change', () => {});
}

async function selectFiles() {
    const result = await window.suyoka.dialog.openFiles();
    if (result.success && result.files && result.files.length > 0) {
        selectedPdfFiles = result.files;
        document.getElementById('files-input').value = result.files.map(f => f.name).join(', ');
    }
}

async function runPdfTool() {
    const tool = document.getElementById('pdf-tool').value;
    const pageRange = document.getElementById('page-range').value;
    const outputName = document.getElementById('output-name').value || 'output.pdf';
    const resultsDiv = document.getElementById('pdf-results');
    const statusBadge = document.getElementById('pdf-status');

    if (selectedPdfFiles.length === 0) {
        resultsDiv.innerHTML = '<p class="error">Please select PDF files first.</p>';
        return;
    }

    statusBadge.textContent = 'Processing...';
    resultsDiv.innerHTML = '<p class="empty-state">Running ' + tool + '...</p>';

    await new Promise(resolve => setTimeout(resolve, 1200));

    const inputNames = selectedPdfFiles.map(f => f.name).join(', ');
    resultsDiv.innerHTML = '<div class="pdf-result">' +
        '<div class="pdf-meta">Tool: ' + tool + '</div>' +
        '<div class="pdf-detail">Input: ' + escapeHtml(inputNames) + '</div>' +
        '<div class="pdf-detail">Output: ' + escapeHtml(outputName) + '</div>' +
        '<div class="pdf-hint">Page range: ' + escapeHtml(pageRange) + '</div>' +
    '</div>';

    statusBadge.textContent = 'Done';
}

function clearPdf() {
    selectedPdfFiles = [];
    document.getElementById('files-input').value = '';
    document.getElementById('page-range').value = 'all';
    document.getElementById('output-name').value = 'output.pdf';
    document.getElementById('pdf-results').innerHTML = '<p class="empty-state">Select PDF files and choose a tool to start.</p>';
    document.getElementById('pdf-status').textContent = 'Ready';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function initLicenseSection() {
    const licenseSection = document.getElementById('license');
    if (!licenseSection) return;
    const licenses = await LicenseManager.getLicenses();
    renderMyLicenses(licenses);
}

function renderMyLicenses(licenses) {
    const listDiv = document.getElementById('my-licenses-list');
    if (!listDiv) return;
    if (!licenses || licenses.length === 0) {
        listDiv.innerHTML = '<p class="empty-state">No hay licencias activas.</p>';
        return;
    }
    listDiv.innerHTML = licenses.map(license => {
        const expired = LicenseManager.isExpired(license);
        const statusClass = expired ? 'expired' : 'active';
        const statusText = expired ? 'Expirada' : 'Activa';
        return '<div class="license-item"><div class="license-item-info"><div class="license-item-name">' + license.appName + '</div><div class="license-item-key">' + license.key + '</div></div><span class="license-item-status ' + statusClass + '">' + statusText + '</span></div>';
    }).join('');
}

async function activateLicense() {
    const keyInput = document.getElementById('license-key-input');
    const resultDiv = document.getElementById('license-result');
    if (!keyInput || !resultDiv) return;
    const rawKey = keyInput.value.trim();
    if (!rawKey || rawKey.length < 10) {
        showLicenseResult(resultDiv, 'error', 'Ingresa un código de licencia válido.');
        return;
    }
    const result = await LicenseManager.activate(rawKey);
    if (result.success) {
        showLicenseResult(resultDiv, 'success', 'Licencia activada correctamente.');
        keyInput.value = '';
        const licenses = await LicenseManager.getLicenses();
        renderMyLicenses(licenses);
    } else {
        showLicenseResult(resultDiv, 'error', result.error);
    }
}

async function validateLicense() {
    const resultDiv = document.getElementById('validate-result');
    if (!resultDiv) return;
    const result = await LicenseManager.validate();
    if (result.valid) {
        showLicenseResult(resultDiv, 'success', 'Licencia válida.\n\nOrigen: ' + result.source + '\nFeatures: ' + (result.features || []).join(', '));
    } else {
        showLicenseResult(resultDiv, 'error', result.error || 'Licencia no válida.');
    }
}

function showLicenseResult(element, type, message) {
    element.className = 'license-result ' + type;
    element.textContent = message;
    element.style.display = 'block';
    setTimeout(() => { element.style.display = 'none'; }, 8000);
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
}
