const TOTAL_STEPS = 3;

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. INITIALIZE ELEMENTS
    // ==========================================
    const form = document.getElementById('user-application-form');
    const progressBarFill = document.getElementById('progress-bar');
    const purposeSelect = document.getElementById('purpose');
    const specifyPurposeGroup = document.getElementById('specify-purpose-group');
    const specifyInput = document.getElementById('specify_purpose');
    
    // Terms & Submit Button
    const termsCheckbox = document.getElementById('terms_condition');
    const submitBtn = document.getElementById('submit-btn');

    // Exit Warning Modal Elements
    const exitModal = document.getElementById('exit-warning-modal');
    const confirmExitBtn = document.getElementById('confirm-exit-btn');
    const modalRefDisplay = document.getElementById('modal-ref-display');
    let pendingDestination = null;

    // Terms Modal Elements (NEW)
    const termsModal = document.getElementById('terms-modal');
    const termsLink = document.querySelector('.terms-link');


    // ==========================================
    // 2. VALIDATION LOGIC
    // ==========================================
    function validateField(field) {
        field.classList.remove('error');
        
        if (field.type === 'checkbox') {
            const wrapper = field.closest('.checkbox-wrapper');
            if(wrapper) wrapper.classList.remove('error-border');
        }

        // Checkbox Validation
        if (field.type === 'checkbox') {
            if (!field.checked) {
                const wrapper = field.closest('.checkbox-wrapper');
                if(wrapper) wrapper.classList.add('error-border');
                return false;
            }
        } 
        // Text/Select Validation
        else {
            if (!field.value || field.value.trim() === "") {
                field.classList.add('error');
                return false;
            }
        }
        return true;
    }

    window.validateStep = function(stepNumber) {
        const stepElement = document.getElementById(`step-${stepNumber}`);
        const requiredFields = stepElement.querySelectorAll('[required]');
        let stepIsValid = true;

        requiredFields.forEach(field => {
            if (!validateField(field)) stepIsValid = false;
        });

        if (stepNumber === 3 && purposeSelect.value === 'Other') {
            if (!validateField(specifyInput)) stepIsValid = false;
        }

        return stepIsValid;
    }


    // ==========================================
    // 3. NAVIGATION LOGIC (Stepper)
    // ==========================================
    window.nextStep = function(currentStep) {
        if (!validateStep(currentStep)) return;
        const next = currentStep + 1;
        switchStep(currentStep, next);
    }

    window.prevStep = function(currentStep) {
        const prev = currentStep - 1;
        switchStep(currentStep, prev);
    }

    function switchStep(from, to) {
        document.getElementById(`step-${from}`).classList.add('hidden');
        document.getElementById(`step-${from}`).classList.remove('current-step');
        
        document.getElementById(`step-${to}`).classList.remove('hidden');
        document.getElementById(`step-${to}`).classList.add('current-step');

        updateStepperUI(to);
    }

    function updateStepperUI(activeStep) {
        for (let i = 1; i <= TOTAL_STEPS; i++) {
            const indicator = document.getElementById(`step-indicator-${i}`);
            const circle = indicator.querySelector('.step-circle');
            
            indicator.classList.remove('active', 'complete');
            circle.innerHTML = i;

            if (i < activeStep) {
                indicator.classList.add('complete');
                circle.innerHTML = '<i class="fas fa-check"></i>'; 
            } else if (i === activeStep) {
                indicator.classList.add('active');
            }
        }

        let widthPercentage = 0;
        if (activeStep === 1) widthPercentage = 0;
        else if (activeStep === 2) widthPercentage = 50;
        else if (activeStep === 3) widthPercentage = 100;

        progressBarFill.style.width = `${widthPercentage}%`;
    }


    // ==========================================
    // 4. SUBMISSION LOGIC
    // ==========================================
    window.submitApplication = async function() {
        if (!validateStep(3)) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        if (data.purpose === 'Other') {
            data.purpose = data.specify_purpose;
        }

        // --- SIMULATE API CALL & SUCCESS ---
        const datePart = new Date().toISOString().slice(0,10).replace(/-/g,"");
        const randomPart = Math.floor(1000 + Math.random() * 9000);
        const mockRefNumber = `BCA${datePart}${randomPart}`;

        document.getElementById('generated-ref-number').innerText = mockRefNumber;
        document.querySelector('.stepper-wrapper').style.display = 'none';

        document.getElementById('step-3').classList.add('hidden');
        document.getElementById('step-3').classList.remove('current-step');

        document.getElementById('success-step').classList.remove('hidden');
        document.getElementById('success-step').classList.add('current-step');
        
        console.log("Application Submitted. Ref:", mockRefNumber);
    }


    // ==========================================
    // 5. CONDITIONAL FIELD & CHECKBOX LOGIC
    // ==========================================
    function updateSpecifyPurposeVisibility() {
        if (purposeSelect.value === 'Other') {
            specifyPurposeGroup.classList.remove('hidden');
            specifyInput.setAttribute('required', 'required');
        } else {
            specifyPurposeGroup.classList.add('hidden');
            specifyInput.removeAttribute('required');
        }
    }

    function toggleSubmitButton() {
        if (termsCheckbox && submitBtn) {
            if (termsCheckbox.checked) {
                submitBtn.disabled = false;
            } else {
                submitBtn.disabled = true;
            }
        }
    }

    if (purposeSelect) purposeSelect.addEventListener('change', updateSpecifyPurposeVisibility);
    if (termsCheckbox) termsCheckbox.addEventListener('change', toggleSubmitButton);


    // ==========================================
    // 6. MODALS & WARNING LOGIC
    // ==========================================
    
    // --- A. Terms and Conditions Modal ---
    if (termsLink) {
        termsLink.addEventListener('click', function(e) {
            e.preventDefault();
            termsModal.style.display = 'flex';
        });
    }

    window.closeTermsModal = function() {
        termsModal.style.display = 'none';
    }

    window.acceptTerms = function() {
        termsModal.style.display = 'none';
        if (termsCheckbox) {
            termsCheckbox.checked = true;
            // Manually fire logic to enable submit button
            toggleSubmitButton();
            // Also clear error style if it was there
            const wrapper = termsCheckbox.closest('.checkbox-wrapper');
            if(wrapper) wrapper.classList.remove('error-border');
        }
    }

    // --- B. Exit Warning Logic ---
    
    // NEW: A flag to tell the browser "This specific exit is okay"
    let isIntentionalExit = false; 

    window.attemptLeave = function(destination) {
        const refText = document.getElementById('generated-ref-number').innerText;
        const isSuccessVisible = !document.getElementById('success-step').classList.contains('hidden');

        if (refText && refText !== 'LOADING...' && isSuccessVisible) {
            pendingDestination = destination;
            if(modalRefDisplay) modalRefDisplay.innerText = refText;
            if(exitModal) exitModal.style.display = 'flex';
        } else {
            executeNavigation(destination);
        }
    }

    function executeNavigation(dest) {
        // 1. Set the flag to TRUE before navigating
        isIntentionalExit = true;

        if (dest === 'reload') {
            location.reload();
        } else if (dest) {
            window.location.href = dest;
        }
    }

    if (confirmExitBtn) {
        confirmExitBtn.onclick = function() {
            if(exitModal) exitModal.style.display = 'none';
            executeNavigation(pendingDestination);
        };
    }

    window.closeWarningModal = function() {
        if(exitModal) exitModal.style.display = 'none';
        pendingDestination = null;
    }

    window.copyRefFromModal = function() {
        if(modalRefDisplay) {
            navigator.clipboard.writeText(modalRefDisplay.innerText)
                .then(() => alert("Copied to clipboard!"))
                .catch(console.error);
        }
    }

    // BROWSER RELOAD/CLOSE PROTECTION
    window.addEventListener('beforeunload', function (e) {
        const refText = document.getElementById('generated-ref-number').innerText;
        const isSuccessVisible = !document.getElementById('success-step').classList.contains('hidden');

        // NEW CHECK: "&& !isIntentionalExit"
        // Only show the browser popup if the user hit 'X' or 'F5'
        // Do NOT show it if they clicked our "Yes" button
        if (refText && refText !== 'LOADING...' && isSuccessVisible && !isIntentionalExit) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    // ==========================================
    // 7. INITIAL SETUP
    // ==========================================
    updateStepperUI(1);
    updateSpecifyPurposeVisibility();
    toggleSubmitButton();
});