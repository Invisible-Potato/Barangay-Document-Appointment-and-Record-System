document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. GLOBAL ELEMENT SELECTION
    // ==========================================
    const trackingForm = document.getElementById('tracking-form');
    const referenceInput = document.getElementById('reference-number');
    const statusDisplay = document.getElementById('status-display');
    const modal = document.getElementById('data-privacy-modal');
    const acceptBtn = document.getElementById('accept-dpa-btn');
    const closeBtn = document.querySelector('.close-btn');
    const splashScreen = document.querySelector('.splash-screen');
    const splashLogo = document.querySelector('.splash-logo');


    // ==========================================
    // 2. SPLASH SCREEN LOGIC
    // ==========================================
    if (splashScreen && splashLogo) {
        // Listen for the end of the CSS animation on the logo
        splashLogo.addEventListener('animationend', () => {
            
            // Start fading out the background container
            splashScreen.classList.add('fade-out-container');
            
            // Wait for the fade transition (0.5s), then remove from DOM
            setTimeout(() => {
                splashScreen.remove();
            }, 500); 
        });
    }


    // ==========================================
    // 3. DATA PRIVACY ACT (DPA) MODAL LOGIC
    // ==========================================
    const dpaAccepted = localStorage.getItem('dpaAccepted');
    
    // Only show modal if user hasn't accepted yet AND splash screen is gone (or simultaneous)
    // Note: Z-index in CSS ensures splash screen covers this if they pop up together.
    if (!dpaAccepted) {
        modal.style.display = 'flex'; 
    }

    if (acceptBtn) {
        acceptBtn.onclick = () => {
            localStorage.setItem('dpaAccepted', 'true');
            modal.style.display = 'none';
        };
    }

    if (closeBtn) {
        closeBtn.onclick = () => {
            modal.style.display = 'none';
        };
    }


    // ==========================================
    // 4. APPLICATION TRACKING LOGIC
    // ==========================================
    if (trackingForm) {
        trackingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const refNo = referenceInput.value.trim().toUpperCase();
            
            // Reset status display
            statusDisplay.innerHTML = 'Checking status...';
            statusDisplay.style.backgroundColor = '#fff3cd'; // Yellowish tint
            statusDisplay.style.display = 'block'; // Ensure it's visible if we hid it with CSS :empty

            // This endpoint must be implemented in your Ktor backend
            const trackEndpoint = `/api/track/${refNo}`; 

            try {
                const response = await fetch(trackEndpoint);
                
                if (response.status === 404) {
                    statusDisplay.innerHTML = `❌ Reference number <strong>${refNo}</strong> not found.`;
                    statusDisplay.style.backgroundColor = '#f8d7da'; // Reddish tint
                    return;
                }

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                
                const status = data.status || 'Pending'; 
                let statusText = `✅ Status for <strong>${refNo}</strong>: <strong>${status}</strong>`;
                let bgColor = '#d4edda'; // Greenish tint

                if (status === 'Ready for Pickup') {
                    statusText += `<br>Your certificate is ready!`;
                    bgColor = '#c3e6cb';
                } else if (status === 'Pending' || status === 'Processing') {
                     statusText += `<br>Your application is currently being reviewed.`;
                     bgColor = '#fff3cd';
                }

                statusDisplay.innerHTML = statusText;
                statusDisplay.style.backgroundColor = bgColor;

            } catch (error) {
                console.error('Tracking Error:', error);
                statusDisplay.innerHTML = '⚠️ An error occurred. Check console for details.';
                statusDisplay.style.backgroundColor = '#f8d7da';
            }
        });
    }
});