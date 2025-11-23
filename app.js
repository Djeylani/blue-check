// app.js – Front‑end logic for Blue‑Collar Safety Tracker

// Initialize Signature Pad
const canvas = document.getElementById('sigPad');
const signaturePad = new SignaturePad(canvas, {
  backgroundColor: 'rgba(255, 255, 255, 0)',
});

// Clear button handler
document.getElementById('clearSig').addEventListener('click', () => {
  signaturePad.clear();
});

// Form submission handler
const form = document.getElementById('safetyForm');
const statusDiv = document.getElementById('statusMessage');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusDiv.textContent = 'Submitting...';

  // Gather checkbox values
  const checks = {};
  ['brakes', 'hydraulics', 'lights', 'ppe', 'fuel'].forEach((name) => {
    checks[name] = form.elements[name].checked;
  });

  // Get signature image (PNG data URL)
  let signatureData = null;
  if (!signaturePad.isEmpty()) {
    signatureData = signaturePad.toDataURL('image/png');
  } else {
    statusDiv.textContent = 'Please provide a signature.';
    return;
  }

  // Get team ID from URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const teamId = urlParams.get('team') || 'default';

  const payload = {
    checks,
    signature: signatureData,
    teamId,
  };

  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (response.ok) {
      statusDiv.textContent = '✅ Submitted! Check your email.';
      form.reset();
      signaturePad.clear();
    } else if (response.status === 429) {
      statusDiv.innerHTML = `❌ Daily quota exceeded (${result.current}/${result.limit}). <a href="upgrade.html?team=${teamId}" style="color: #4a90e2; text-decoration: underline;">Upgrade now</a>`;
    } else {
      statusDiv.textContent = `❌ Error: ${result.message || 'Submission failed'}`;
    }
  } catch (err) {
    console.error(err);
    statusDiv.textContent = '❌ Network error. Try again later.';
  }
});
