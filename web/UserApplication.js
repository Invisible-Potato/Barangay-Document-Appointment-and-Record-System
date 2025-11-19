document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('user-application-form');
    const purposeSelect = document.getElementById('purpose');
    const specifyPurposeGroup = document.getElementById('specify-purpose-group');
    const specifyInput = document.getElementById('specify_purpose');
    const progressBar = document.getElementById('progress-bar');
    const totalSteps = 3;

    // --- Conditional Purpose Field Logic ---
    function updateSpecifyPurposeVisibility() {
        if (purposeSelect.value === 'Other') {
            specifyPurposeGroup.classList.remove('hidden');
            specifyInput.setAttribute('required', 'required');
        } else {
            specifyPurposeGroup.classList.add('hidden');
            specifyInput.removeAttribute('required');
            specifyInput.value = ''; // Clear value if hidden
        }
    }

    // Initial check and event listener setup
    updateSpecifyPurposeVisibility(); 
    purposeSelect.addEventListener('change', updateSpecifyPurposeVisibility);

    // --- Validation Logic ---
    window.validateStep = function(stepNumber) {
        const step = document.getElementById(`step-${stepNumber}`);
        const requiredFields = step.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            // Check for empty string (or default 'Select' option)
            if (!field.value || field.value.trim() === "") {
                isValid = false;
                field.style.borderColor = 'red'; 
            } else {
                field.style.borderColor = '#ccc'; 
            }
        });

        // Specific check for Step 3: Conditional "Specify Purpose" validation
        if (stepNumber === 3 && purposeSelect.value === 'Other' && !specifyInput.value.trim()) {
            isValid = false;
            specifyInput.style.borderColor = 'red';
        }

        return isValid;
    };

    // --- Navigation Logic ---
    window.nextStep = function(currentStep) {
        if (validateStep(currentStep)) {
            const next = currentStep + 1;
            
            // Hide current, show next
            document.getElementById(`step-${currentStep}`).classList.remove('current-step');
            document.getElementById(`step-${currentStep}`).classList.add('hidden');
            
            document.getElementById(`step-${next}`).classList.add('current-step');
            document.getElementById(`step-${next}`).classList.remove('hidden');
            
            // Update progress bar
            const progressPercentage = (next / totalSteps) * 100;
            progressBar.style.width = `${progressPercentage}%`;
        } else {
            alert('Please complete all required fields before proceeding.');
        }
    };

    window.prevStep = function(currentStep) {
        const prev = currentStep - 1;
        
        // Hide current, show previous
        document.getElementById(`step-${currentStep}`).classList.remove('current-step');
        document.getElementById(`step-${currentStep}`).classList.add('hidden');
        
        document.getElementById(`step-${prev}`).classList.add('current-step');
        document.getElementById(`step-${prev}`).classList.remove('hidden');

        // Update progress bar
        const progressPercentage = (prev / totalSteps) * 100;
        progressBar.style.width = `${progressPercentage}%`;
    };

    // --- Final Submission Logic ---
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Final validation check on the last step (Step 3)
        if (validateStep(3)) {
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            
            // IMPORTANT: If 'Other' was chosen, replace the general 'purpose' field 
            // with the specific text from 'specify_purpose' for the backend:
            if (data.purpose === 'Other') {
                data.purpose = data.specify_purpose;
            }
            // Remove the temporary 'specify_purpose' field before sending:
            delete data.specify_purpose; 

            console.log('Final Data Ready to Send to Ktor Backend:', data);
            
            // *** INSERT KTOR API FETCH CALL HERE ***
            // e.g., fetch('/api/submit/application', { method: 'POST', body: JSON.stringify(data), ...})

            alert('Application submitted successfully! Check console for data object.');

        } else {
            alert('Please complete all required fields before submitting.');
        }
    });
});