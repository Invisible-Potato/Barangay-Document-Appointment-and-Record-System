// Manage Appointment functionality - Connected to Spring Boot Backend
document.addEventListener('DOMContentLoaded', function() {
    // API Base URL
    const API_BASE_URL = 'http://localhost:8081/api/appointments';

    // Modal elements
    const statusModal = document.getElementById('statusModal');
    const deleteModal = document.getElementById('deleteModal');
    const cancelStatusUpdate = document.getElementById('cancelStatusUpdate');
    const cancelDelete = document.getElementById('cancelDelete');
    const closeButtons = document.querySelectorAll('.close-btn');

    // Search and filter functionality
    const searchInput = document.querySelector('.search-input');
    const statusFilter = document.getElementById('status-filter');
    const purposeFilter = document.getElementById('purpose-filter');
    const appointmentsList = document.querySelector('.appointments-list');

    // Stats elements
    const statValues = document.querySelectorAll('.stat-value');
    const statSubtitles = document.querySelectorAll('.stat-subtitle');

    let currentAppointmentItem = null;
    let appointmentToDelete = null;
    let allAppointments = [];

    // Initialize the page
    loadAppointments();
    setupEventListeners();

    function setupEventListeners() {
        // Search functionality
        searchInput.addEventListener('input', filterAppointments);

        // Filter functionality
        statusFilter.addEventListener('change', filterAppointments);
        purposeFilter.addEventListener('change', filterAppointments);

        // Modal events
        cancelStatusUpdate.addEventListener('click', () => statusModal.style.display = 'none');
        cancelDelete.addEventListener('click', () => deleteModal.style.display = 'none');

        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                statusModal.style.display = 'none';
                deleteModal.style.display = 'none';
            });
        });

        // Confirm status update
        document.getElementById('confirmStatusUpdate').addEventListener('click', confirmStatusUpdate);

        // Confirm deletion
        document.getElementById('confirmDelete').addEventListener('click', confirmDelete);

        // Quick action buttons
        document.getElementById('new-appointment').addEventListener('click', () => {
            alert('New Appointment functionality would open a booking form.');
        });

        document.getElementById('download-docs').addEventListener('click', () => {
            alert('Download Documents functionality would show available documents for download.');
        });

        document.getElementById('contact-support').addEventListener('click', () => {
            alert('Contact Support functionality would open a contact form or show support information.');
        });

        document.getElementById('bulk-delete').addEventListener('click', bulkDeleteCompleted);
    }

    // Load appointments from backend
    async function loadAppointments() {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error('Failed to fetch appointments');

            allAppointments = await response.json();
            renderAppointments(allAppointments);
            updateStats(allAppointments);
        } catch (error) {
            console.error('Error loading appointments:', error);
            alert('Error loading appointments. Please check console for details.');
        }
    }

    // Render appointments to the DOM
    function renderAppointments(appointments) {
        appointmentsList.innerHTML = '';

        if (appointments.length === 0) {
            appointmentsList.innerHTML = '<div class="no-appointments">No appointments found</div>';
            return;
        }

        appointments.forEach(appointment => {
            const appointmentElement = createAppointmentElement(appointment);
            appointmentsList.appendChild(appointmentElement);
        });
    }

    // Create appointment HTML element
    function createAppointmentElement(appointment) {
        const statusClass = getStatusClass(appointment.status);
        const statusText = getStatusText(appointment.status);

        const appointmentElement = document.createElement('div');
        appointmentElement.className = 'appointment-item';
        appointmentElement.setAttribute('data-status', appointment.status.toLowerCase());
        appointmentElement.setAttribute('data-purpose', getPurposeSlug(appointment.purpose));
        appointmentElement.setAttribute('data-id', appointment.id);

        appointmentElement.innerHTML = `
            <div class="appointment-header">
                <div>
                    <div class="appointment-title">${appointment.firstName} ${appointment.lastName}</div>
                    <div class="appointment-ref">${appointment.referenceNumber}</div>
                </div>
                <div class="appointment-status ${statusClass}">${statusText}</div>
            </div>

            <div class="appointment-details">
                <div class="detail-section">
                    <div class="section-title">Appointment Date</div>
                    <div class="detail-item">
                        <div class="detail-value">${formatDate(appointment.preferredDate)}</div>
                    </div>

                    <div class="section-title" style="margin-top: 15px;">Time Slot</div>
                    <div class="detail-item">
                        <div class="detail-value">${formatTimeSlot(appointment.preferredTime)}</div>
                    </div>
                </div>

                <div class="detail-section">
                    <div class="section-title">Contact Information</div>
                    <div class="detail-item">
                        <div class="detail-label">Phone</div>
                        <div class="detail-value">${appointment.phoneNo}</div>
                    </div>

                    <div class="section-title" style="margin-top: 15px;">Address</div>
                    <div class="detail-item">
                        <div class="detail-value">${appointment.address}</div>
                    </div>
                </div>
            </div>

            <div class="purpose-section">
                <div class="purpose-title">Purpose</div>
                <div class="purpose-details">${appointment.purpose}</div>

                <div class="purpose-title" style="margin-top: 15px;">Personal Details</div>
                <div class="purpose-details">${appointment.sex}, ${appointment.civilStatus}</div>

                <div class="purpose-title" style="margin-top: 15px;">Email</div>
                <div class="purpose-details">${appointment.emailAddress}</div>
            </div>

            <div class="appointment-actions">
                ${getActionButtons(appointment.status, appointment.id)}
            </div>
        `;

        // Add event listeners to action buttons
        addActionEventListeners(appointmentElement, appointment.id);

        return appointmentElement;
    }

    // Add event listeners to action buttons
    function addActionEventListeners(appointmentElement, appointmentId) {
        // Approve/Reject/Complete buttons
        const statusButtons = appointmentElement.querySelectorAll('.approve-btn, .reject-btn, .complete-btn');
        statusButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                currentAppointmentItem = appointmentElement;
                let newStatus = '';

                if (this.classList.contains('approve-btn')) {
                    document.getElementById('statusModalTitle').textContent = 'Approve Appointment';
                    newStatus = 'APPROVED';
                } else if (this.classList.contains('reject-btn')) {
                    document.getElementById('statusModalTitle').textContent = 'Reject Appointment';
                    newStatus = 'REJECTED';
                } else if (this.classList.contains('complete-btn')) {
                    document.getElementById('statusModalTitle').textContent = 'Complete Appointment';
                    newStatus = 'COMPLETED';
                }

                document.getElementById('newStatus').value = newStatus;
                statusModal.style.display = 'flex';
            });
        });

        // Delete button
        const deleteBtn = appointmentElement.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', function() {
                appointmentToDelete = appointmentElement;
                const refNumber = appointmentElement.querySelector('.appointment-ref').textContent;
                document.getElementById('deleteRefNumber').textContent = refNumber;
                deleteModal.style.display = 'flex';
            });
        }

        // Reschedule button
        const rescheduleBtn = appointmentElement.querySelector('.reschedule-btn');
        if (rescheduleBtn) {
            rescheduleBtn.addEventListener('click', function() {
                const refNumber = appointmentElement.querySelector('.appointment-ref').textContent;
                alert(`Reschedule functionality for: ${refNumber}\nThis would open a rescheduling form.`);
                // You can implement reschedule modal similar to status update
            });
        }
    }

    // Get appropriate action buttons based on status
    function getActionButtons(status, appointmentId) {
        switch (status.toUpperCase()) {
            case 'PENDING':
                return `
                    <button class="action-btn approve-btn">Approve</button>
                    <button class="action-btn reject-btn">Reject</button>
                    <button class="action-btn reschedule-btn">Reschedule</button>
                    <button class="action-btn delete-btn">Delete</button>
                `;
            case 'APPROVED':
                return `
                    <button class="action-btn complete-btn">Mark Complete</button>
                    <button class="action-btn reschedule-btn">Reschedule</button>
                    <button class="action-btn delete-btn">Delete</button>
                `;
            case 'COMPLETED':
                return `<button class="action-btn delete-btn">Delete</button>`;
            case 'REJECTED':
                return `<button class="action-btn delete-btn">Delete</button>`;
            default:
                return `<button class="action-btn delete-btn">Delete</button>`;
        }
    }

    // Confirm status update
    async function confirmStatusUpdate() {
        if (!currentAppointmentItem) return;

        const appointmentId = currentAppointmentItem.getAttribute('data-id');
        const newStatus = document.getElementById('newStatus').value;

        try {
            const response = await fetch(`${API_BASE_URL}/${appointmentId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!response.ok) throw new Error('Failed to update status');

            // Update UI
            const statusElement = currentAppointmentItem.querySelector('.appointment-status');
            statusElement.textContent = getStatusText(newStatus);
            statusElement.className = `appointment-status ${getStatusClass(newStatus)}`;
            currentAppointmentItem.setAttribute('data-status', newStatus.toLowerCase());

            // Update actions buttons
            const actionsContainer = currentAppointmentItem.querySelector('.appointment-actions');
            actionsContainer.innerHTML = getActionButtons(newStatus, appointmentId);
            addActionEventListeners(currentAppointmentItem, appointmentId);

            alert(`Appointment status updated to ${newStatus}`);
            statusModal.style.display = 'none';

            // Reload stats
            loadAppointments();

        } catch (error) {
            console.error('Error updating status:', error);
            alert('Error updating appointment status.');
        }
    }

    // Confirm deletion
    async function confirmDelete() {
        if (!appointmentToDelete) return;

        const appointmentId = appointmentToDelete.getAttribute('data-id');
        const softDelete = document.getElementById('softDelete').checked;

        try {
            if (softDelete) {
                // Soft delete - update status to cancelled
                await fetch(`${API_BASE_URL}/${appointmentId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'REJECTED' })
                });
                alert(`Appointment has been archived.`);
            } else {
                // Hard delete
                const response = await fetch(`${API_BASE_URL}/${appointmentId}`, {
                    method: 'DELETE'
                });

                if (!response.ok) throw new Error('Failed to delete appointment');

                appointmentToDelete.remove();
                alert(`Appointment has been permanently deleted.`);
            }

            deleteModal.style.display = 'none';
            loadAppointments(); // Reload to update stats

        } catch (error) {
            console.error('Error deleting appointment:', error);
            alert('Error deleting appointment.');
        }
    }

    // Bulk delete completed appointments
    async function bulkDeleteCompleted() {
        const completedAppointments = allAppointments.filter(apt =>
            apt.status.toUpperCase() === 'COMPLETED'
        );

        if (completedAppointments.length === 0) {
            alert('No completed appointments to delete.');
            return;
        }

        if (!confirm(`Are you sure you want to delete ${completedAppointments.length} completed appointments? This action cannot be undone.`)) {
            return;
        }

        try {
            // Delete each completed appointment
            for (const appointment of completedAppointments) {
                await fetch(`${API_BASE_URL}/${appointment.id}`, { method: 'DELETE' });
            }

            alert(`Successfully deleted ${completedAppointments.length} completed appointments.`);
            loadAppointments();

        } catch (error) {
            console.error('Error in bulk delete:', error);
            alert('Error deleting completed appointments.');
        }
    }

    // Filter appointments based on search and filters
    function filterAppointments() {
        const statusValue = statusFilter.value;
        const purposeValue = purposeFilter.value;
        const searchTerm = searchInput.value.toLowerCase();

        const appointmentElements = document.querySelectorAll('.appointment-item');

        appointmentElements.forEach(item => {
            const status = item.getAttribute('data-status');
            const purpose = item.getAttribute('data-purpose');
            const textContent = item.textContent.toLowerCase();

            const statusMatch = statusValue === 'all' || status === statusValue;
            const purposeMatch = purposeValue === 'all' || purpose === purposeValue;
            const searchMatch = textContent.includes(searchTerm);

            item.style.display = (statusMatch && purposeMatch && searchMatch) ? 'block' : 'none';
        });
    }

    // Update statistics
    function updateStats(appointments) {
        const pending = appointments.filter(apt => apt.status.toUpperCase() === 'PENDING').length;
        const approved = appointments.filter(apt => apt.status.toUpperCase() === 'APPROVED').length;
        const completed = appointments.filter(apt => apt.status.toUpperCase() === 'COMPLETED').length;
        const total = appointments.length;

        // Update stat values
        if (statValues[0]) statValues[0].textContent = pending;
        if (statValues[1]) statValues[1].textContent = approved;
        if (statValues[2]) statValues[2].textContent = completed;
        if (statValues[3]) statValues[3].textContent = total;

        // Update today's counts (you can enhance this with actual date filtering)
        const today = new Date().toISOString().split('T')[0];
        const todayPending = appointments.filter(apt =>
            apt.status.toUpperCase() === 'PENDING' &&
            apt.preferredDate === today
        ).length;

        if (statSubtitles[0]) statSubtitles[0].textContent = `${todayPending} today`;
    }

    // Helper functions
    function getStatusClass(status) {
        const statusMap = {
            'PENDING': 'status-pending',
            'APPROVED': 'status-approved',
            'COMPLETED': 'status-completed',
            'REJECTED': 'status-cancelled',
            'RESCHEDULED': 'status-pending'
        };
        return statusMap[status.toUpperCase()] || 'status-pending';
    }

    function getStatusText(status) {
        const textMap = {
            'PENDING': 'Pending Review',
            'APPROVED': 'Approved',
            'COMPLETED': 'Completed',
            'REJECTED': 'Cancelled',
            'RESCHEDULED': 'Rescheduled'
        };
        return textMap[status.toUpperCase()] || 'Pending Review';
    }

    function getPurposeSlug(purpose) {
        return purpose.toLowerCase().replace(/\s+/g, '-');
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }

    function formatTimeSlot(timeSlot) {
        // Convert "14:00-15:00" to "2:00 PM - 3:00 PM"
        const [start, end] = timeSlot.split('-');
        return `${formatTime(start)} - ${formatTime(end)}`;
    }

    function formatTime(timeStr) {
        const [hours, minutes] = timeStr.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }
});