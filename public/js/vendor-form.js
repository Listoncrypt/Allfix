

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('vendorRegisterForm');
  const checkbox = document.getElementById('vendorTermsCheckbox');
  const submitBtn = document.getElementById('submitVendorBtn');
  const termsBox = document.getElementById('termsEnforcementBox');
  const statusMsg = document.getElementById('termsStatusMsg');
  const modal = document.getElementById('vendorSuccessModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  if (!form || !checkbox || !submitBtn) return;

  function readFileAsDataUrl(file, label) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(`Your browser could not read ${label}. Please choose a JPG, PNG, WebP${label === 'your ID' ? ' or PDF' : ''} file and try again.`));
      try { reader.readAsDataURL(file); }
      catch (_) { reject(new Error(`Your browser could not read ${label}. Please choose a JPG, PNG, or WebP image${label === 'your ID' ? ' or PDF' : ''} and try again.`)); }
    });
  }

  async function compressIdentityImage(file, label) {
    if (!file.type.startsWith('image/')) return file;
    if (file.size <= 900 * 1024) return file;

    let bitmap;
    let objectUrl;
    try {
      if ('createImageBitmap' in window) {
        bitmap = await createImageBitmap(file);
      } else {
        objectUrl = URL.createObjectURL(file);
        bitmap = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = objectUrl;
        });
      }
      const maxDimension = 1800;
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image compression is unavailable in this browser.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      let compressed = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
      if (!compressed) throw new Error('Image compression failed. Please choose another photo.');
      if (compressed.size > 900 * 1024) {
        compressed = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.68));
      }
      if (!compressed) throw new Error('Image compression failed. Please choose another photo.');
      return new File([compressed], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
    } catch (error) {
      if (file.size <= 4 * 1024 * 1024) return file;
      throw new Error(`${label} is too large to upload from this device. Choose a smaller image and try again.`);
    } finally {
      if (bitmap && typeof bitmap.close === 'function') bitmap.close();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }

  async function readUpload(input, label) {
    const file = input?.files?.[0];
    if (!file) throw new Error(`Please upload ${label}.`);
    if (file.type === 'application/pdf' && file.size > 2 * 1024 * 1024) {
      throw new Error(`${label} PDF must be 2 MB or smaller. Choose a clear photo or a smaller PDF.`);
    }
    const uploadFile = await compressIdentityImage(file, label);
    if (uploadFile.size > 4 * 1024 * 1024) throw new Error(`${label} must be 4 MB or smaller. Please choose a smaller file.`);
    return readFileAsDataUrl(uploadFile, label);
  }

  const categorySelect = document.getElementById('category');
  if (categorySelect) {
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get('cat');
    if (catParam) {
      const catMap = {
        'property': 'Property Sales & Rentals',
        'home': 'Home Services',
        'cars': 'Cars & Vehicles',
        'beauty': 'Beauty & Personal Grooming',
        'wellness': 'Wellness & Fitness',
        'decor': 'Interior Decoration & Design',
        'events': 'Events & Catering',
        'travel': 'Visa & Travel Assistance',
        'visa': 'Visa & Travel Assistance',
        'medical': 'Medical Virtual Assistance',
        'mva': 'Medical Virtual Assistance',
        'construction': 'Construction & Land',
        'cleaning': 'Cleaning & Janitorial',
        'appliances': 'Appliance Repairs',
        'products': 'Products & Spare Parts',
        'other': 'Other Specialist Services'
      };
      const matched = catMap[catParam.toLowerCase()] ||
        [...categorySelect.options].find(opt => opt.value.toLowerCase().includes(catParam.toLowerCase()))?.value;
      if (matched) {
        categorySelect.value = matched;
      }
    }
  }
  submitBtn.disabled = !checkbox.checked;
  updateVendorTermsVisuals(checkbox.checked);
  checkbox.addEventListener('change', () => {
    const isChecked = checkbox.checked;
    submitBtn.disabled = !isChecked;
    updateVendorTermsVisuals(isChecked);
  });

  function updateVendorTermsVisuals(isChecked) {
    if (isChecked) {
      termsBox.classList.add('terms-accepted');
      statusMsg.className = 'terms-status-msg success';
      statusMsg.textContent = ' Vendor Terms & Conditions v1.0 accepted. You can now submit your application.';
    } else {
      termsBox.classList.remove('terms-accepted');
      statusMsg.className = 'terms-status-msg';
      statusMsg.textContent = '';
    }
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!checkbox.checked) {
      statusMsg.className = 'terms-status-msg error';
      statusMsg.textContent = 'Please accept the Vendor Terms & Conditions before submitting your application.';
      checkbox.focus();
      return;
    }
    const specialtiesInput = document.getElementById('specialties').value.trim();
    const specialtiesList = specialtiesInput ? specialtiesInput.split(',').map(s => s.trim()) : [];

    const formData = {
      fullName: document.getElementById('fullName').value.trim(),
      businessName: document.getElementById('businessName').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      email: document.getElementById('email').value.trim(),
      category: document.getElementById('category').value,
      specialties: specialtiesList,
      experienceYears: document.getElementById('experienceYears').value,
      operatingAreas: document.getElementById('operatingAreas').value.trim(),
      regNumber: document.getElementById('regNumber').value.trim(),
      address: document.getElementById('address').value.trim(),
      residentialAddress: document.getElementById('residentialAddress').value.trim(),
      identityDocumentType: document.getElementById('identityDocumentType').value,
      identityConsent: document.getElementById('identityConsent').checked,
      termsAccepted: true,
      termsVersion: 'v1.0'
    };
    if (!formData.fullName || !formData.phone || !formData.category || !formData.experienceYears) {
      alert('Please fill in all required fields (Full Name, Phone, Category, and Years of Experience).');
      return;
    }
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
        <path d="M12 2a10 10 0 0 1 10 10"></path>
      </svg>
      Submitting Application...
    `;

    try {
      statusMsg.className = 'terms-status-msg';
      statusMsg.textContent = 'Preparing your private ID and selfie uploads…';
      const identityDocumentUpload = await readUpload(document.getElementById('identityDocumentFile'), 'your ID');
      const identitySelfieUpload = await readUpload(document.getElementById('identitySelfieFile'), 'your selfie');
      statusMsg.textContent = 'Sending your application securely…';
      const response = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, identityDocumentUpload, identitySelfieUpload })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to submit vendor application.');
      }
      document.getElementById('modalVendorId').textContent = result.vendorId;
      document.getElementById('modalAgrId').textContent = result.agreementId;
      document.getElementById('modalAgrVersion').textContent = 'Vendor Terms v1.0';
      document.getElementById('modalTimestamp').textContent = new Date().toISOString();
      document.getElementById('modalVendorName').textContent = formData.businessName || formData.fullName;
      modal.classList.add('open');
      form.reset();
      statusMsg.textContent = '';
      checkbox.checked = false;
      submitBtn.disabled = true;
      updateVendorTermsVisuals(false);

    } catch (err) {
      statusMsg.className = 'terms-status-msg error';
      const errorMessage = err.message || '';
      statusMsg.textContent = /string did not match|expected pattern|notreadableerror/i.test(errorMessage)
        ? 'Your browser could not process one of the uploaded files. Please choose a JPG, PNG, or WebP image (PDF is accepted for ID) and try again.'
        : errorMessage || 'An error occurred while submitting your application.';
      // Keep errors in the page: mobile browsers can turn low-level file or fetch
      // exceptions into an opaque native alert such as "string did not match...".
    } finally {
      submitBtn.innerHTML = originalBtnText;
      submitBtn.disabled = !checkbox.checked;
    }
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.remove('open');
    });
  }

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('open');
    }
  });
});
