const form = document.getElementById('report-form');
const summaryPreview = document.getElementById('report-summary');
const reportsList = document.getElementById('reports-list');
const emptyReports = document.getElementById('empty-reports');
const reportTemplate = document.getElementById('report-row-template');
const statusBanner = document.getElementById('report-status');
const statusMessage = statusBanner.querySelector('p');
const statusIcon = statusBanner.querySelector('.material-symbols-outlined');
const portalId = new URLSearchParams(window.location.search).get('assembly') || 'santa-assembly';
const storageKey = `life-word-reports-${portalId}`;
let currentPreviewDate = '';
let remoteReports = {};
let assemblyContextReady;

function showStatus(message, isError) {
  statusMessage.textContent = message;
  statusBanner.style.backgroundColor = isError ? '#fef2f2' : '';
  statusBanner.style.borderColor = isError ? '#b91c1c' : '';
  statusMessage.style.color = isError ? '#b91c1c' : '';
  statusBanner.setAttribute('role', isError ? 'alert' : 'status');
  statusIcon.textContent = isError ? '×' : '✓';
  statusBanner.hidden = false;
}

function getAssemblyContext() {
  const staticAssemblies = {
    'santa-assembly': {
      name: 'Santa Assembly',
      assembly: 'SANTA',
      district: 'NOSO'
    },
    'bamenda-assembly': {
      name: 'Bamenda Assembly',
      assembly: 'BAMENDA',
      district: 'MEZAM'
    }
  };

  if (staticAssemblies[portalId]) return staticAssemblies[portalId];

  try {
    const assemblies = JSON.parse(localStorage.getItem('life-word-assemblies') || '[]');
    const assembly = assemblies.find((item) => item.id === portalId);
    if (assembly) {
      return {
        name: assembly.name,
        assembly: assembly.name.replace(/\s+assembly$/i, ''),
        district: assembly.division || assembly.region
      };
    }
  } catch (error) {
    console.error('Unable to read the assembly portal.', error);
  }

  return null;
}

async function updateAssemblyContext() {
  let context = getAssemblyContext();
  if (!context) {
    try {
      const assembly = await window.lifeWordSupabaseService.getAssembly(portalId);
      if (!assembly) throw new Error('The selected assembly could not be found.');
      context = {
        name: assembly.name,
        assembly: assembly.name.replace(/\s+assembly$/i, ''),
        district: assembly.division || assembly.region
      };
    } catch (error) {
      console.error('Unable to load the report assembly.', error);
      showStatus(error.message || 'Unable to load this assembly. Reports cannot be saved.', true);
      return false;
    }
  }

  form.elements.assembly.value = context.assembly;
  form.elements.district.value = context.district;
  document.title = `Sunday Reports — ${context.name} | Life Word Archive`;

  document.querySelector('body > div > header span:not(.material-symbols-outlined)').textContent =
    context.name;
  document.querySelector('body > div > aside > div:nth-child(2) span:first-child').textContent =
    context.name;
  document.querySelector('body > div > aside > div:nth-child(2) span:last-child').textContent =
    context.assembly;
  document.getElementById('mobile-nav-title').textContent = context.name;
  return true;
}

function preservePortalLinks() {
  document.querySelectorAll('a[href="assembly.html"], a[href="reports.html"], a[href="photos.html"], a[href="videos.html"], a[href="audios.html"]')
    .forEach((link) => {
      link.href = `${link.getAttribute('href')}?assembly=${encodeURIComponent(portalId)}`;
    });
}

function getFormData() {
  const data = new FormData(form);
  const values = Object.fromEntries(data.entries());

  return {
    date: values.date,
    startTime: values.startTime,
    district: values.district.trim(),
    assembly: values.assembly.trim(),
    moderator: values.moderator.trim(),
    hymns: values.hymns,
    prayers: values.prayers,
    testimonies: values.testimonies,
    testimonyDetails: values.testimonyDetails.trim(),
    praises: values.praises.trim(),
    wordTopic: values.wordTopic.trim(),
    teacher: values.teacher.trim(),
    audioReference: values.audioReference.trim() || 'Refer to Audio',
    announcements: values.announcements.trim(),
    weeklyProgram: values.weeklyProgram.trim(),
    men: values.men,
    women: values.women,
    youths: values.youths,
    children: values.children,
    offering: values.offering,
    endPrayer: values.endPrayer.trim(),
    endTime: values.endTime
  };
}

function formatServiceDate(date) {
  if (!date) return '[DATE]';

  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(`${date}T00:00:00`));
}

function formatTime(time) {
  if (!time) return '[TIME]';

  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')}${period}`;
}

function buildSummary(report) {
  const total = Number(report.men) + Number(report.women) +
    Number(report.youths) + Number(report.children);
  const testimonyDetails = report.testimonyDetails
    ? ` (${report.testimonyDetails})`
    : '';

  return [
    '🎤 SUNDAY SERVICE REPORT',
    '',
    '🌍 AFRICA LIFE WORD MISSION',
    '🇨🇲 CAMEROON LIFE WORD MISSION',
    '',
    `⛪ ECCLESIASTIC DISTRICT OF ${report.district.toUpperCase()}`,
    `🏛 ${report.assembly.toUpperCase()} ASSEMBLY`,
    '',
    '📋 SUNDAY SERVICE REPORT',
    formatServiceDate(report.date),
    '',
    `🕘 Start Time: ${formatTime(report.startTime)}`,
    `👤 MODERATOR: ${report.moderator}`,
    '',
    `🎵 HYMNS: (${report.hymns})`,
    `🙏 PRAYERS: ${report.prayers}`,
    `💬 TESTIMONIES: ${report.testimonies}${testimonyDetails}`,
    `🎶 PRAISES: ${report.praises || '—'}`,
    '',
    `📖 THE WORD: ${report.wordTopic}`,
    `🗣 TEACHER: ${report.teacher}`,
    `(${report.audioReference})`,
    '',
    '📢 ANNOUNCEMENTS',
    report.announcements,
    '',
    '📅 WEEKLY PROGRAM',
    report.weeklyProgram,
    '',
    `👥 TOTAL PARTICIPANTS: ${total}`,
    `Men: ${report.men}`,
    `Women: ${report.women}`,
    `Youths: ${report.youths}`,
    `Children: ${report.children}`,
    '',
    `💰 Offering: ${report.offering} frs`,
    '',
    `🙏 END PRAYER: ${report.endPrayer}`,
    `🕛 END TIME: ${formatTime(report.endTime)}`,
    '',
    '💙 COMMUNICATION DEPARTMENT'
  ].join('\n');
}

function updatePreview() {
  const report = getFormData();
  summaryPreview.textContent = buildSummary(report);
}

function readSavedReports() {
  try {
    return {
      ...remoteReports,
      ...JSON.parse(localStorage.getItem(storageKey) || '{}')
    };
  } catch (error) {
    console.error('Unable to read saved reports.', error);
    return remoteReports;
  }
}

function saveReports(reports) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(reports));
    return true;
  } catch (error) {
    console.error('Unable to save reports.', error);
    showStatus('The report could not be saved. Check browser storage and try again.', true);
    return false;
  }
}

function getReport(date) {
  return readSavedReports()[date];
}

function downloadReport(date) {
  const report = getReport(date);
  if (!report) return;

  const blob = new Blob([report.summary], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sunday-report-${date}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function filterSavedReports() {
  const query = document.getElementById('saved-report-search').value.trim().toLowerCase();
  const selectedDate = document.getElementById('saved-report-date').value;
  let visible = 0;

  reportsList.querySelectorAll('.report-row').forEach((row) => {
    const matchQuery = !query || row.dataset.search.includes(query);
    const matchDate = !selectedDate || row.dataset.date === selectedDate;
    const show = matchQuery && matchDate;
    row.hidden = !show;
    if (show) visible++;
  });

  emptyReports.hidden = visible > 0;
}

function renderSavedReports() {
  const reports = readSavedReports();
  const dates = Object.keys(reports).sort((a, b) => b.localeCompare(a));

  reportsList.replaceChildren();
  dates.forEach((date) => {
    const report = reports[date];
    const row = reportTemplate.content.firstElementChild.cloneNode(true);
    const title = row.querySelector('[data-report-title]');
    const meta = row.querySelector('[data-report-meta]');
    const openButton = row.querySelector('[data-action="open-report-preview"]');
    const downloadButton = row.querySelector('[data-action="download-report"]');

    row.dataset.date = date;
    row.dataset.search = `${report.assembly} ${report.district} ${report.moderator} ${report.wordTopic} ${report.summary}`.toLowerCase();
    title.textContent = `Sunday Service Report — ${formatServiceDate(date)}`;
    meta.textContent = `${report.assembly} Assembly · ${report.totalParticipants} participants · ${report.offering} frs offering`;
    openButton.dataset.date = date;
    downloadButton.dataset.date = date;
    reportsList.appendChild(row);
  });

  document.getElementById('saved-report-count').textContent =
    `${dates.length} ${dates.length === 1 ? 'report' : 'reports'} saved`;
  emptyReports.hidden = dates.length > 0;
  filterSavedReports();
}

form.addEventListener('input', updatePreview);
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    if (!await assemblyContextReady) return;
    const report = getFormData();
    report.summary = buildSummary(report);
    report.totalParticipants = Number(report.men) + Number(report.women) +
      Number(report.youths) + Number(report.children);
    report.savedAt = new Date().toISOString();
    const user = await window.lifeWordAuth.requireUser();
    if (!user) return;
    const blob = new Blob([report.summary], { type: 'text/plain;charset=utf-8' });
    const uploaded = await window.lifeWordSupabaseService.uploadArchiveFile(
      'report',
      blob,
      `Sunday service report ${report.date}.txt`,
      portalId,
      report
    );
    if (!uploaded) return;

    remoteReports[report.date] = report;
    const reports = readSavedReports();
    reports[report.date] = report;
    const savedLocally = saveReports(reports);
    renderSavedReports();
    showStatus(
      savedLocally
        ? `Report for ${formatServiceDate(report.date)} saved successfully.`
        : `Report for ${formatServiceDate(report.date)} was uploaded, but could not be cached in this browser.`,
      !savedLocally
    );
    document.getElementById('create-report-modal').close();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    console.error('Unable to save report.', error);
    showStatus(error.message || 'The report could not be uploaded. Please try again.', true);
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById('saved-report-search').addEventListener('input', filterSavedReports);
document.getElementById('saved-report-date').addEventListener('change', filterSavedReports);

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  const dialog = document.getElementById(control.dataset.dialog);

  switch (control.dataset.action) {
    case 'show-dialog':
      dialog.showModal();
      break;
    case 'close-dialog':
      dialog.close();
      break;
    case 'open-report-preview':
      currentPreviewDate = control.dataset.date;
      document.getElementById('preview-title').textContent =
        `Sunday Service Report — ${formatServiceDate(currentPreviewDate)}`;
      document.getElementById('preview-meta').textContent =
        `${getReport(currentPreviewDate).assembly} Assembly`;
      document.getElementById('preview-summary').textContent =
        getReport(currentPreviewDate).summary;
      document.getElementById('preview-modal').showModal();
      break;
    case 'download-report':
      downloadReport(control.dataset.date);
      break;
    case 'download-preview':
      downloadReport(currentPreviewDate);
      break;
  }
});

async function loadRemoteReports() {
  try {
    const files = await window.lifeWordSupabaseService.listArchiveFiles('report', portalId);
    files.forEach((file) => {
      if (file.details && file.details.date && file.details.summary) {
        remoteReports[file.details.date] = file.details;
      }
    });
    renderSavedReports();
  } catch (error) {
    console.error('Unable to load saved reports from Supabase.', error);
    showStatus(
      'Shared reports could not be loaded. Reports saved in this browser remain available.',
      true
    );
  }
}

renderSavedReports();
assemblyContextReady = updateAssemblyContext();
preservePortalLinks();
updatePreview();
loadRemoteReports();
