document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. GLOBAL ELEMENT SELECTION
    // ==========================================
    const splashScreen = document.querySelector('.splash-screen');
    const splashLogo = document.querySelector('.splash-logo');
    
    const modal = document.getElementById('data-privacy-modal');
    const acceptBtn = document.getElementById('accept-dpa-btn');
    const closeBtn = document.querySelector('.close-btn');
    
    const trackingForm = document.getElementById('tracking-form');
    const referenceInput = document.getElementById('reference-number');
    const statusDisplay = document.getElementById('status-display');

    // ==========================================
    // 2. SPLASH SCREEN & PRIVACY LOGIC (The Fix)
    // ==========================================
    
    // Check Memory
    const hasVisitedSession = sessionStorage.getItem('hasVisitedHome'); // Clears when browser closes
    const hasAcceptedDPA = localStorage.getItem('dpaAccepted');       // Saves forever

    // A. SPLASH SCREEN LOGIC
    // Only show if user has NOT visited in this session
    if (!hasVisitedSession) {
        if (splashScreen && splashLogo) {
            // 1. Make it visible (since we hid it in HTML)
            splashScreen.style.display = 'flex'; 
            
            // 2. Play animation logic
            splashLogo.addEventListener('animationend', () => {
                splashScreen.classList.add('fade-out-container');
                setTimeout(() => {
                    splashScreen.remove(); // Remove from DOM
                    
                    // 3. Trigger Modal AFTER splash is done (if needed)
                    checkAndShowModal();
                }, 500);
            });
            
            // Mark session as visited immediately so next reload/home press is silent
            sessionStorage.setItem('hasVisitedHome', 'true');
        }
    } else {
        // User has visited: Ensure splash is gone and check modal immediately
        if (splashScreen) splashScreen.remove(); 
        checkAndShowModal();
    }

    // B. MODAL HELPER FUNCTION
    function checkAndShowModal() {
        // Only show if user has NOT accepted DPA yet
        if (!hasAcceptedDPA && modal) {
            modal.style.display = 'flex'; // Turn it on
        }
    }

    // C. MODAL BUTTONS
    if (acceptBtn) {
        acceptBtn.onclick = () => {
            localStorage.setItem('dpaAccepted', 'true');
            if (modal) modal.style.display = 'none';
        };
    }

    if (closeBtn) {
        closeBtn.onclick = () => {
            if (modal) modal.style.display = 'none';
        };
    }

    // ==========================================
    // 3. APPLICATION TRACKING LOGIC
    // ==========================================
    if (trackingForm) {
        trackingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Basic validation
            if (!referenceInput.value) return;

            const refNo = referenceInput.value.trim().toUpperCase();
            
            // Reset status display UI
            statusDisplay.innerHTML = 'Checking status...';
            statusDisplay.style.backgroundColor = '#fff3cd'; // Yellowish
            statusDisplay.style.display = 'block'; 
            statusDisplay.style.color = '#333';

            // --- KTOR BACKEND CONNECTION ---
            // Replace with your actual IP if testing on phone, e.g., http://192.168.1.5:8080/api...
            const trackEndpoint = `http://localhost:8080/api/track/${refNo}`; 

            try {
                const response = await fetch(trackEndpoint);
                
                // Handle 404 (Not Found) specifically
                if (response.status === 404) {
                    statusDisplay.innerHTML = `❌ Reference number <strong>${refNo}</strong> not found.`;
                    statusDisplay.style.backgroundColor = '#f8d7da'; // Red
                    statusDisplay.style.color = '#721c24';
                    return;
                }

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                
                // Logic to display different messages based on status
                const status = data.status || 'Pending'; 
                let statusText = `✅ Status for <strong>${refNo}</strong>: <br><h3>${status}</h3>`;
                let bgColor = '#d4edda'; // Green

                if (status === 'Ready for Pickup') {
                    statusText += `<p>Your certificate is ready at the Barangay Hall!</p>`;
                    bgColor = '#c3e6cb';
                } else if (status === 'Pending' || status === 'Processing') {
                     statusText += `<p>Your application is currently being reviewed.</p>`;
                     bgColor = '#fff3cd'; // Yellow
                } else if (status === 'Rejected') {
                    statusText += `<p>Please contact the barangay for details.</p>`;
                    bgColor = '#f8d7da'; // Red
                }

                statusDisplay.innerHTML = statusText;
                statusDisplay.style.backgroundColor = bgColor;

            } catch (error) {
                console.error('Tracking Error:', error);
                statusDisplay.innerHTML = '⚠️ System Error. Is the server running?';
                statusDisplay.style.backgroundColor = '#e2e3e5'; // Grey
            }
        });
    }
});