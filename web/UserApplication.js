const TOTAL_STEPS = 3;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize elements
    const form = document.getElementById('user-application-form');
    const progressBarFill = document.getElementById('progress-bar');
    const purposeSelect = document.getElementById('purpose');
    const specifyPurposeGroup = document.getElementById('specify-purpose-group');
    const specifyInput = document.getElementById('specify_purpose');

    // 1. Validation Logic
    function validateField(field) {
        field.classList.remove('error');
        if (!field.value || field.value.trim() === "") {
            field.classList.add('error');
            return false;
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

        // Special case for conditional field in Step 3
        if (stepNumber === 3 && purposeSelect.value === 'Other') {
            if (!validateField(specifyInput)) stepIsValid = false;
        }

        return stepIsValid;
    }

    // 2. Navigation Logic
    window.nextStep = function(currentStep) {
        if (!validateStep(currentStep)) {
            // Optional: Simple shake animation or toast here
            return; 
        }

        const next = currentStep + 1;
        switchStep(currentStep, next);
    }

    window.prevStep = function(currentStep) {
        const prev = currentStep - 1;
        switchStep(currentStep, prev);
    }

    function switchStep(from, to) {
        // Toggle Visibility
        document.getElementById(`step-${from}`).classList.add('hidden');
        document.getElementById(`step-${from}`).classList.remove('current-step');
        
        document.getElementById(`step-${to}`).classList.remove('hidden');
        document.getElementById(`step-${to}`).classList.add('current-step');

        updateStepperUI(to);
    }

    // 3. Stepper UI Logic
    function updateStepperUI(activeStep) {
        // A. Handle Circles and Labels
        for (let i = 1; i <= TOTAL_STEPS; i++) {
            const indicator = document.getElementById(`step-indicator-${i}`);
            const circle = indicator.querySelector('.step-circle');
            
            // Reset base classes
            indicator.classList.remove('active', 'complete');
            circle.innerHTML = i; // Reset to number

            if (i < activeStep) {
                // Completed Steps
                indicator.classList.add('complete');
                circle.innerHTML = '<i class="fas fa-check"></i>'; // FontAwesome Checkmark
            } else if (i === activeStep) {
                // Current Active Step
                indicator.classList.add('active');
            }
        }

        // B. Handle Progress Line Width
        // 0% at step 1. 50% at step 2. 100% at step 3.
        let widthPercentage = 0;
        if (activeStep === 1) widthPercentage = 0;
        else if (activeStep === 2) widthPercentage = 50;
        else if (activeStep === 3) widthPercentage = 100;

        progressBarFill.style.width = `${widthPercentage}%`;
    }

    // 4. Submission Logic
    window.submitApplication = function() {
        if (!validateStep(3)) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Handle 'Other' purpose
        if (data.purpose === 'Other') data.purpose = data.specify_purpose;
        delete data.specify_purpose;

        console.log("Submitting:", data);
        alert("Application Submitted! (Check Console)");
        
        // Reset
        form.reset();
        switchStep(3, 1);
        updateSpecifyPurposeVisibility();
    }

    // 5. Conditional Field Logic
    function updateSpecifyPurposeVisibility() {
        if (purposeSelect.value === 'Other') {
            specifyPurposeGroup.classList.remove('hidden');
            specifyInput.setAttribute('required', 'required');
        } else {
            specifyPurposeGroup.classList.add('hidden');
            specifyInput.removeAttribute('required');
        }
    }

    purposeSelect.addEventListener('change', updateSpecifyPurposeVisibility);
    
    // Initial Setup
    updateStepperUI(1);
    updateSpecifyPurposeVisibility();
});