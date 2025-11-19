document.addEventListener('DOMContentLoaded', () => {
    const trackingForm = document.getElementById('tracking-form');
    const referenceInput = document.getElementById('reference-number');
    const statusDisplay = document.getElementById('status-display');
    const modal = document.getElementById('data-privacy-modal');
    const acceptBtn = document.getElementById('accept-dpa-btn');
    const closeBtn = document.querySelector('.close-btn');

    // --- Data Privacy Act Pop-up Logic ---
    // Check if the user has accepted the DPA
    const dpaAccepted = localStorage.getItem('dpaAccepted');
    if (!dpaAccepted) {
        modal.style.display = 'flex'; // Show the modal
    }

    // Handle acceptance
    acceptBtn.onclick = () => {
        localStorage.setItem('dpaAccepted', 'true');
        modal.style.display = 'none';
    };

    // Handle close button
    closeBtn.onclick = () => {
        // You might decide to force acceptance, but for now, allow closing
        modal.style.display = 'none';
    };


    // --- Application Tracking Logic ---
    trackingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const refNo = referenceInput.value.trim();
        statusDisplay.innerHTML = 'Checking status...';
        statusDisplay.style.backgroundColor = '#fff3cd'; // Yellowish tint

        // **STEP 1: Implement the Fetch Request**
        // This is where your JavaScript talks to the Kotlin Backend (Ktor API)
        const trackEndpoint = `/api/track/${refNo}`; // Ensure your Ktor route matches this structure

        try {
            const response = await fetch(trackEndpoint);
            
            if (response.status === 404) {
                // Not found in the database
                statusDisplay.innerHTML = `❌ Reference number <strong>${refNo}</strong> not found. Please verify.`;
                statusDisplay.style.backgroundColor = '#f8d7da'; // Reddish tint
                return;
            }

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            // **STEP 2: Display the Status**
            let statusText = `✅ Status for <strong>${refNo}</strong>: <strong>${data.status}</strong>`;
            let bgColor = '#d4edda'; // Greenish tint

            if (data.status === 'Ready for Pickup') {
                statusText += `<br>Your certificate is ready! You may now proceed to the Barangay Hall to claim it.`;
                bgColor = '#c3e6cb';
            } else if (data.status === 'Pending') {
                 statusText += `<br>Your application is awaiting review by the Secretary.`;
                 bgColor = '#fff3cd';
            }

            statusDisplay.innerHTML = statusText;
            statusDisplay.style.backgroundColor = bgColor;

        } catch (error) {
            console.error('Tracking Error:', error);
            statusDisplay.innerHTML = '⚠️ An error occurred while communicating with the server.';
            statusDisplay.style.backgroundColor = '#f8d7da';
        }
    });
});