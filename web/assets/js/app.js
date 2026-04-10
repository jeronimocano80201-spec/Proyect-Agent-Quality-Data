/**
 * Data Quality Inspector - Script Principal
 * Funcionalidades:
 * - Carga y validación de archivos CSV
 * - Generación de reportes de calidad
 * - Análisis y visualización de datos
 */

// ===== ELEMENTOS DEL DOM =====
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');
const fileInfoSection = document.getElementById('fileInfoSection');
const previewSection = document.getElementById('previewSection');
const analyzeSection = document.getElementById('analyzeSection');
const reportSection = document.getElementById('reportSection');
const analyzeBtn = document.getElementById('analyzeBtn');
const resetBtn = document.getElementById('resetBtn');

// ===== ESTADO DE LA APLICACIÓN =====
let fileData = null;
let fileName = '';
let analysisReport = null;

// ===== EVENT LISTENERS - DRAG AND DROP =====
dropZone.addEventListener('dragover', handleDragOver);
dropZone.addEventListener('dragleave', handleDragLeave);
dropZone.addEventListener('drop', handleDrop);
dropZone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
        handleFileUpload(e.target.files[0]);
    }
});

// ===== FUNCIONES DE DRAG AND DROP =====
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
        handleFileUpload(files[0]);
    }
}

// ===== FUNCIONES DE MENSAJES =====
function showError(message) {
    const errorText = document.getElementById('errorText');
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    setTimeout(() => errorMessage.classList.add('hidden'), 5000);
}

function showSuccess(message) {
    const successText = document.getElementById('successText');
    successText.textContent = message;
    successMessage.classList.remove('hidden');
    setTimeout(() => successMessage.classList.add('hidden'), 5000);
}

// ===== CARGA Y VALIDACIÓN DE ARCHIVOS =====
function handleFileUpload(file) {
    // Validar tipo de archivo
    if (!file.name.endsWith('.csv')) {
        showError('Por favor, carga un archivo CSV válido.');
        return;
    }

    // Validar tamaño (10MB máximo)
    if (file.size > 10 * 1024 * 1024) {
        showError('El archivo es demasiado grande. Máximo 10MB.');
        return;
    }

    fileName = file.name;
    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            const content = e.target.result;
            const lines = content.split('\n').filter(line => line.trim());
            const rows = lines.map(line => parseCSVLine(line));

            fileData = rows;
            const rowCount = lines.length - 1;

            // Actualizar información del archivo
            document.getElementById('fileName').textContent = fileName;
            document.getElementById('fileSize').textContent = (file.size / 1024).toFixed(2) + ' KB';
            document.getElementById('rowCount').textContent = rowCount.toLocaleString();
            fileInfoSection.classList.remove('hidden');

            // Mostrar vista previa
            showPreview(rows);

            // Mostrar botón de análisis
            analyzeSection.classList.remove('hidden');
            resetBtn.classList.add('hidden');
            analyzeBtn.classList.remove('hidden');
            reportSection.classList.add('hidden');

            showSuccess(`✓ Archivo cargado correctamente: ${fileName}`);
        } catch (err) {
            showError('Error al procesar el archivo CSV.');
            fileData = null;
        }
    };

    reader.readAsText(file);
}

// ===== PARSEO DE CSV =====
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }

    result.push(current.trim());
    return result;
}

// ===== VISTA PREVIA =====
function showPreview(rows) {
    const headers = rows[0];
    const dataRows = rows.slice(1);
    const previewRows = dataRows.slice(0, 10);

    // Actualizar conteos
    document.getElementById('previewRows').textContent = previewRows.length;
    document.getElementById('totalRows').textContent = dataRows.length;
    document.getElementById('columnCount').textContent = headers.length;
    document.getElementById('totalRowsInfo').textContent = dataRows.length;

    // Crear tabla
    const table = document.getElementById('previewTable');
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');

    // Limpiar contenido anterior
    thead.innerHTML = '';
    tbody.innerHTML = '';

    // Agregar encabezados
    const headerRow = document.createElement('tr');
    const rowNumHeader = document.createElement('th');
    rowNumHeader.className = 'row-number';
    rowNumHeader.textContent = '#';
    headerRow.appendChild(rowNumHeader);

    headers.forEach((header, idx) => {
        const th = document.createElement('th');
        th.textContent = header || `Columna ${idx + 1}`;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);

    // Agregar filas de datos
    previewRows.forEach((row, rowIdx) => {
        const tr = document.createElement('tr');
        
        const rowNumCell = document.createElement('td');
        rowNumCell.className = 'row-number';
        rowNumCell.textContent = rowIdx + 2;
        tr.appendChild(rowNumCell);

        row.forEach((cell, cellIdx) => {
            const td = document.createElement('td');
            if (cell) {
                td.textContent = cell;
            } else {
                td.classList.add('empty');
                td.textContent = '— vacío —';
            }
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    previewSection.classList.remove('hidden');
}

// ===== ANÁLISIS DE CALIDAD =====
function analyzeData() {
    if (!fileData || fileData.length === 0) {
        showError('Por favor, carga un archivo primero.');
        return;
    }

    // Mostrar estado de carga
    const originalText = analyzeBtn.innerHTML;
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<span class="pulse-dot">●</span> Analizando...';

    // Simular análisis
    setTimeout(() => {
        try {
            analysisReport = generateQualityReport(fileData);
            displayReport(analysisReport);
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = originalText;
            resetBtn.classList.remove('hidden');
        } catch (err) {
            showError('Error al analizar el archivo.');
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = originalText;
        }
    }, 1500);
}

// ===== GENERACIÓN DE REPORTE =====
function generateQualityReport(data) {
    const headers = data[0];
    const rows = data.slice(1);

    const emptyByColumn = {};
    const duplicateRows = new Set();
    let totalMissingValues = 0;

    // Inicializar contadores
    headers.forEach(header => {
        emptyByColumn[header] = 0;
    });

    // Analizar datos
    const rowStrings = new Set();
    rows.forEach((row, rowIdx) => {
        const rowString = row.join('|');
        if (rowStrings.has(rowString)) {
            duplicateRows.add(rowIdx);
        }
        rowStrings.add(rowString);

        row.forEach((cell, colIdx) => {
            const header = headers[colIdx];
            if (!cell || cell.trim() === '') {
                emptyByColumn[header]++;
                totalMissingValues++;
            }
        });
    });

    // Detectar inconsistencias de formato
    const formatIssues = [];
    headers.forEach((header, idx) => {
        const values = rows.map(row => row[idx]).filter(v => v && v.trim());
        if (values.length > 0) {
            if (header.toLowerCase().includes('email')) {
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                const invalidEmails = values.filter(v => !emailPattern.test(v));
                if (invalidEmails.length > 0) {
                    formatIssues.push({
                        column: header,
                        type: 'Email',
                        invalid: invalidEmails.length
                    });
                }
            }
            if (header.toLowerCase().includes('telefono') || header.toLowerCase().includes('phone')) {
                const phonePattern = /^\+?[\d\s\-()]{7,}$/;
                const invalidPhones = values.filter(v => !phonePattern.test(v));
                if (invalidPhones.length > 0) {
                    formatIssues.push({
                        column: header,
                        type: 'Teléfono',
                        invalid: invalidPhones.length
                    });
                }
            }
            if (header.toLowerCase().includes('fecha') || header.toLowerCase().includes('date')) {
                const datePattern = /^\d{4}-\d{2}-\d{2}$|^\d{2}\/\d{2}\/\d{4}$/;
                const invalidDates = values.filter(v => !datePattern.test(v));
                if (invalidDates.length > 0) {
                    formatIssues.push({
                        column: header,
                        type: 'Fecha',
                        invalid: invalidDates.length
                    });
                }
            }
        }
    });

    return {
        timestamp: new Date().toLocaleString('es-ES'),
        totalRows: rows.length,
        totalColumns: headers.length,
        columns: headers,
        emptyByColumn,
        formatIssues,
        duplicateRows: duplicateRows.size,
        totalMissingValues,
        completeness: (
            ((rows.length * headers.length - totalMissingValues) /
            (rows.length * headers.length)) *
            100
        ).toFixed(2),
        issues: formatIssues.length + Object.values(emptyByColumn).filter(v => v > 0).length
    };
}

// ===== MOSTRAR REPORTE =====
function displayReport(report) {
    const completeness = parseFloat(report.completeness);
    const isHealth = completeness > 80;
    const isWarning = completeness > 50 && completeness <= 80;
    const isError = completeness <= 50;

    // Actualizar card resumen
    const summaryCard = document.getElementById('summaryCard');
    summaryCard.classList.remove('health-good', 'health-warning', 'health-critical');
    if (isHealth) summaryCard.classList.add('health-good');
    else if (isWarning) summaryCard.classList.add('health-warning');
    else summaryCard.classList.add('health-critical');

    // Actualizar badge de salud
    const badge = document.getElementById('healthBadge');
    if (isHealth) {
        badge.className = 'badge health-good';
        badge.textContent = '✓ Saludable';
    } else if (isWarning) {
        badge.className = 'badge health-warning';
        badge.textContent = '⚠ Advertencia';
    } else {
        badge.className = 'badge health-critical';
        badge.textContent = '✗ Crítico';
    }

    // Actualizar estadísticas
    document.getElementById('reportTimestamp').textContent = 'Análisis generado: ' + report.timestamp;
    document.getElementById('statRows').textContent = report.totalRows.toLocaleString();
    document.getElementById('statCols').textContent = report.totalColumns;
    
    const completenessEl = document.getElementById('statCompleteness');
    completenessEl.textContent = report.completeness + '%';
    completenessEl.style.color = isHealth ? '#10b981' : isWarning ? '#f59e0b' : '#ef4444';
    
    document.getElementById('statDuplicates').textContent = report.duplicateRows;
    document.getElementById('statDuplicates').style.color = report.duplicateRows > 0 ? '#f59e0b' : '#10b981';
    document.getElementById('statMissing').textContent = report.totalMissingValues.toLocaleString();
    document.getElementById('statMissingPercent').textContent = `(${(
        (report.totalMissingValues / (report.totalRows * report.totalColumns)) * 100
    ).toFixed(2)}% del total)`;
    document.getElementById('statIssues').textContent = report.issues;
    
    const healthText = document.getElementById('statHealth');
    healthText.textContent = isHealth ? 'Bueno' : isWarning ? 'Regular' : 'Crítico';
    healthText.style.color = isHealth ? '#10b981' : isWarning ? '#f59e0b' : '#ef4444';
    document.getElementById('statHealthDesc').textContent = 'Integridad: ' + report.completeness + '%';

    // Celdas vacías
    const emptyContent = document.getElementById('emptycellsContent');
    const emptyIssues = Object.entries(report.emptyByColumn).filter(([, count]) => count > 0);
    
    if (emptyIssues.length > 0) {
        emptyContent.innerHTML = emptyIssues
            .sort(([, a], [, b]) => b - a)
            .map(([column, count]) => {
                const percentage = ((count / report.totalRows) * 100).toFixed(1);
                return `
                    <div style="margin-bottom: 1rem;">
                        <p style="font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.25rem;">${column}</p>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%"></div>
                        </div>
                        <p style="font-size: 0.875rem; font-weight: 600; color: #374151; margin-top: 0.25rem; text-align: right;">${count} (${percentage}%)</p>
                    </div>
                `;
            })
            .join('');
    } else {
        emptyContent.innerHTML = '<p style="font-size: 0.875rem; color: #10b981; font-weight: 500;">✓ No hay celdas vacías</p>';
    }

    // Inconsistencias de formato
    const formatContent = document.getElementById('formatIssuesContent');
    if (report.formatIssues.length > 0) {
        formatContent.innerHTML = report.formatIssues
            .map(issue => `
                <div class="issue-item">
                    <p class="issue-item-title">${issue.column}</p>
                    <p class="issue-item-desc">Tipo esperado: <span style="font-weight: 500;">${issue.type}</span></p>
                    <span class="issue-item-badge">${issue.invalid} errores</span>
                </div>
            `)
            .join('');
    } else {
        formatContent.innerHTML = '<p style="font-size: 0.875rem; color: #10b981; font-weight: 500;">✓ Todos los formatos son válidos</p>';
    }

    // Recomendaciones
    const recommendations = [];
    if (report.totalMissingValues > 0) {
        recommendations.push(`Se detectaron <strong>${report.totalMissingValues}</strong> celdas vacías. Considera llenarlas con valores válidos.`);
    }
    if (report.duplicateRows > 0) {
        recommendations.push(`Hay <strong>${report.duplicateRows}</strong> filas duplicadas. Revísalas y elimina las innecesarias.`);
    }
    if (report.formatIssues.length > 0) {
        recommendations.push(`Se encontraron <strong>${report.formatIssues.length}</strong> problemas de formato. Valida y estandariza los datos.`);
    }
    if (completeness < 80) {
        recommendations.push(`La integridad de datos es baja (${report.completeness}%). Prioriza limpiar tus datos.`);
    }
    if (recommendations.length === 0) {
        recommendations.push('¡Excelente! Tu archivo CSV está en buenas condiciones.');
    }

    const recList = document.getElementById('recommendationsList');
    recList.innerHTML = recommendations
        .map(rec => `
            <li>
                <span class="bullet" style="${recommendations.length === 1 && recommendations[0].includes('Excelente') ? 'color: #10b981;' : ''}">•</span>
                <span>${rec}</span>
            </li>
        `)
        .join('');

    reportSection.classList.remove('hidden');
    window.scrollTo(0, 0);
}

// ===== REINICIAR APLICACIÓN =====
function resetApp() {
    fileData = null;
    fileName = '';
    analysisReport = null;
    fileInput.value = '';
    fileInfoSection.classList.add('hidden');
    previewSection.classList.add('hidden');
    analyzeSection.classList.add('hidden');
    reportSection.classList.add('hidden');
    errorMessage.classList.add('hidden');
    successMessage.classList.add('hidden');
}

// ===== CONECTAR BOTONES A FUNCIONES =====
analyzeBtn.addEventListener('click', analyzeData);
resetBtn.addEventListener('click', resetApp);
