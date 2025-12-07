// Shared activity data model - Global array of activity objects
// Each activity contains: id, name, durationHours, category, energyLevel, isStarred, note (optional)
let activities = [
    { id: 1, name: 'Diamond Head Hike', durationHours: 2, category: 'Nature', energyLevel: 'High', isStarred: false },
    { id: 2, name: 'Waikiki Beach', durationHours: 3, category: 'Must-see', energyLevel: 'Low', isStarred: false },
    { id: 3, name: 'Pearl Harbor Memorial', durationHours: 2.5, category: 'Must-see', energyLevel: 'Medium', isStarred: false },
    { id: 4, name: 'Hanauma Bay Snorkeling', durationHours: 3, category: 'Nature', energyLevel: 'Medium', isStarred: false },
    { id: 5, name: 'Local Food Tour', durationHours: 2, category: 'Food', energyLevel: 'Low', isStarred: false },
    { id: 6, name: 'Iolani Palace', durationHours: 1.5, category: 'Must-see', energyLevel: 'Low', isStarred: false },
    { id: 7, name: 'Sunset Cruise', durationHours: 2, category: 'Nature', energyLevel: 'Low', isStarred: false },
    { id: 8, name: 'Kualoa Ranch Tour', durationHours: 4, category: 'Nature', energyLevel: 'High', isStarred: false },
    { id: 9, name: 'Farmers Market Visit', durationHours: 1.5, category: 'Food', energyLevel: 'Low', isStarred: false },
    { id: 10, name: 'Ala Moana Shopping', durationHours: 2, category: 'Shopping', energyLevel: 'Low', isStarred: false },
    { id: 11, name: 'Traditional Luau', durationHours: 3, category: 'Culture', energyLevel: 'Low', isStarred: false },
    { id: 12, name: 'Manoa Falls Trail', durationHours: 2, category: 'Nature', energyLevel: 'Medium', isStarred: false }
];

// Counter for generating unique activity IDs
let nextActivityId = 13;

// Timeline data - stores activities added to the timeline
let timelineActivities = [];

// Current activity being added (stored when modal opens)
let currentActivity = null;

// Trip date picker - Current selected trip date (YYYY-MM-DD format)
let currentTripDate = null;

// Saved itineraries data model - Array to store saved day plans
// Each itinerary contains: id, title, city, createdAt, plannedActivities
// Designed to be easily extended with localStorage persistence
let savedItineraries = [];

// Counter for generating unique itinerary IDs
let nextItineraryId = 1;

// Trip style templates - Configuration for each template style
// Each template contains activity IDs and their suggested start times (in 24-hour format as strings)
const tripStyleTemplates = {
    chill: {
        name: 'Chill & Relax Day',
        activities: [
            { id: 2, startTime: '09:00' },  // Waikiki Beach
            { id: 5, startTime: '13:00' },  // Local Food Tour
            { id: 7, startTime: '17:00' }   // Sunset Cruise
        ]
    },
    landmarks: {
        name: 'Photo Spots & Landmarks',
        activities: [
            { id: 6, startTime: '08:00' },  // Iolani Palace
            { id: 3, startTime: '10:00' },  // Pearl Harbor Memorial
            { id: 1, startTime: '13:00' }   // Diamond Head Hike
        ]
    },
    foodie: {
        name: 'Foodie Day',
        activities: [
            { id: 9, startTime: '08:00' },  // Farmers Market Visit
            { id: 5, startTime: '11:00' },  // Local Food Tour
            { id: 11, startTime: '17:00' }  // Traditional Luau
        ]
    },
    active: {
        name: 'Active / Hiking Day',
        activities: [
            { id: 1, startTime: '08:00' },   // Diamond Head Hike
            { id: 12, startTime: '11:00' }, // Manoa Falls Trail
            { id: 4, startTime: '14:00' }    // Hanauma Bay Snorkeling
        ]
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    renderActivityLibrary();
    renderTimeline();
    setupModalListeners();
    setupTabNavigation();
    setupMyActivities();
    setupItineraries();
    setupTripDatePicker();
});

// Trip date picker setup - Initialize date picker and handle changes
function setupTripDatePicker() {
    const datePicker = document.getElementById('trip-date-picker');
    
    if (!datePicker) return;

    // Set default to today's date
    const today = new Date();
    const todayString = today.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    datePicker.value = todayString;
    currentTripDate = todayString;

    // Update currentTripDate from <input type="date"> when user changes the date
    datePicker.addEventListener('change', function() {
        currentTripDate = this.value;
    });
}

// Navigation tabs - Section switching logic
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    const sections = document.querySelectorAll('.content-section');

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetSectionId = this.getAttribute('data-section');

            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));

            // Add active class to clicked tab
            this.classList.add('active');

            // Hide all sections
            sections.forEach(section => {
                section.style.display = 'none';
            });

            // Show target section
            const targetSection = document.getElementById(targetSectionId);
            if (targetSection) {
                targetSection.style.display = 'block';
                
                // Re-render My Activities if switching to that section
                if (targetSectionId === 'my-activities-section') {
                    renderMyActivities();
                }
                
                // Re-render My Itineraries if switching to that section
                if (targetSectionId === 'my-itineraries-section') {
                    renderItineraries();
                }
            }
        });
    });
}

// Plan Day section - Activity Library - Render activity cards from shared data
function renderActivityLibrary() {
    const activityCardsContainer = document.getElementById('activityCards');
    activityCardsContainer.innerHTML = '';

    activities.forEach(activity => {
        const energyBadgeClass = `energy-badge energy-${activity.energyLevel.toLowerCase()}`;
        const card = document.createElement('div');
        card.className = 'activity-card';
        card.innerHTML = `
            <div class="activity-card-header">
                <span class="activity-name">${activity.name}</span>
                <span class="activity-duration">${activity.durationHours}h</span>
            </div>
            <div class="activity-card-meta">
                <span class="activity-category">${activity.category}</span>
                <span class="${energyBadgeClass}" title="Energy level: ${activity.energyLevel}">${activity.energyLevel}</span>
            </div>
            <button class="btn-add" onclick="openAddModal(${activity.id})">Add to day</button>
        `;
        activityCardsContainer.appendChild(card);
    });
}

// Day phases (morning/afternoon/evening) - Define phase boundaries
// Morning: 8:00-11:59, Afternoon: 12:00-16:59, Evening: 17:00-20:00
// Activities starting exactly at phase boundaries are assigned to the later phase
function getPhaseForHour(hour) {
    if (hour >= 8 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour <= 20) return 'evening';
    return null;
}

// Plan Day section - Timeline Panel - Render timeline with hours and activities
function renderTimeline() {
    const timelineContainer = document.getElementById('timelineContainer');
    timelineContainer.innerHTML = '<div class="timeline-line"></div>';

    // Day phases (morning/afternoon/evening) - Create phase sections
    const phases = [
        { name: 'Morning', icon: '🌅', startHour: 8, endHour: 11, className: 'timeline-phase-morning' },
        { name: 'Afternoon', icon: '☀️', startHour: 12, endHour: 16, className: 'timeline-phase-afternoon' },
        { name: 'Evening', icon: '🌙', startHour: 17, endHour: 20, className: 'timeline-phase-evening' }
    ];

    phases.forEach((phase, phaseIndex) => {
        // Create phase container
        const phaseContainer = document.createElement('div');
        phaseContainer.className = `timeline-phase ${phase.className}`;
        phaseContainer.id = `phase-${phase.name.toLowerCase()}`;

        // Create phase label
        const phaseLabel = document.createElement('div');
        phaseLabel.className = 'timeline-phase-label';
        phaseLabel.innerHTML = `<span class="phase-icon">${phase.icon}</span><span class="phase-name">${phase.name}</span>`;
        phaseContainer.appendChild(phaseLabel);

        // Generate hour markers for this phase
        for (let hour = phase.startHour; hour <= phase.endHour; hour++) {
            const hourElement = document.createElement('div');
            hourElement.className = 'timeline-hour';
            hourElement.id = `hour-${hour}`;
            
            const hourLabel = document.createElement('div');
            hourLabel.className = 'timeline-hour-label';
            hourLabel.textContent = formatTime(hour);
            hourElement.appendChild(hourLabel);

            // Create a container for activities at this hour
            const activitiesContainer = document.createElement('div');
            activitiesContainer.className = 'timeline-activities';
            activitiesContainer.id = `activities-${hour}`;
            hourElement.appendChild(activitiesContainer);

            phaseContainer.appendChild(hourElement);
        }

        timelineContainer.appendChild(phaseContainer);
    });

    // Render activities on timeline
    renderTimelineActivities();
    updateTotalHours();
    // Energy is updated in updateTotalHours()
}

// Plan Day section - Timeline Panel - Render activities on the timeline
function renderTimelineActivities() {
    // Clear all activity containers
    for (let hour = 8; hour <= 20; hour++) {
        const container = document.getElementById(`activities-${hour}`);
        if (container) {
            container.innerHTML = '';
        }
    }

    // Sort activities by start time
    const sortedActivities = [...timelineActivities].sort((a, b) => a.startTime - b.startTime);

    // Render each activity
    sortedActivities.forEach(activity => {
        const startHour = activity.startTime;
        const container = document.getElementById(`activities-${startHour}`);
        
        if (container) {
            const activityElement = document.createElement('div');
            activityElement.className = 'timeline-activity';
            activityElement.innerHTML = `
                <div class="timeline-activity-info">
                    <div class="timeline-activity-name">${activity.name}</div>
                    <div class="timeline-activity-time">${formatTime(activity.startTime)} - ${formatTime(activity.startTime + activity.duration)}</div>
                </div>
                <button class="btn-delete" onclick="removeActivity(${activity.id})">Remove</button>
            `;
            container.appendChild(activityElement);
        }
    });
}

// Plan Day section - Timeline Panel - Update total hours display
function updateTotalHours() {
    const totalHours = timelineActivities.reduce((sum, activity) => sum + activity.duration, 0);
    const totalHoursElement = document.getElementById('totalHours');
    const warningMessage = document.getElementById('warningMessage');

    totalHoursElement.textContent = `Total planned: ${totalHours} hours`;

    // Show warning if total hours exceed 9
    if (totalHours > 9) {
        warningMessage.style.display = 'block';
    } else {
        warningMessage.style.display = 'none';
    }

    // Update day energy metrics
    updateDayEnergyMetrics();
    
    // Update day summary analytics
    updateDaySummary();
}

// Energy level scoring - Map energy levels to numeric values
function getEnergyScore(energyLevel) {
    const energyMap = {
        'Low': 1,
        'Medium': 2,
        'High': 3
    };
    return energyMap[energyLevel] || 0;
}

// Update day energy metrics - Calculate and display total energy score
function updateDayEnergyMetrics() {
    let totalEnergyScore = 0;

    // Calculate total energy score from planned activities
    timelineActivities.forEach(timelineActivity => {
        // Find the activity in shared data to get energy level
        const activity = activities.find(a => a.id === timelineActivity.id);
        if (activity) {
            const energyScore = getEnergyScore(activity.energyLevel);
            totalEnergyScore += energyScore;
        }
    });

    // Update energy score display
    const energyScoreElement = document.getElementById('energyScore');
    const energyBarFill = document.getElementById('energyBarFill');
    const energyWarning = document.getElementById('energyWarning');
    
    const maxEnergy = 30; // Maximum energy threshold
    const energyPercentage = Math.min((totalEnergyScore / maxEnergy) * 100, 100);

    energyScoreElement.textContent = `${totalEnergyScore} / ${maxEnergy}`;
    energyBarFill.style.width = `${energyPercentage}%`;

    // Update energy bar color based on level
    if (totalEnergyScore > 20) {
        energyBarFill.className = 'energy-bar-fill high-energy';
        energyWarning.style.display = 'block';
    } else if (totalEnergyScore > 12) {
        energyBarFill.className = 'energy-bar-fill medium-energy';
        energyWarning.style.display = 'none';
    } else {
        energyBarFill.className = 'energy-bar-fill low-energy';
        energyWarning.style.display = 'none';
    }
}

// Category distribution analytics - Calculate total duration per category
function calculateCategoryDistribution() {
    const categoryTotals = {};

    timelineActivities.forEach(timelineActivity => {
        const activity = activities.find(a => a.id === timelineActivity.id);
        if (activity) {
            const category = activity.category;
            if (!categoryTotals[category]) {
                categoryTotals[category] = 0;
            }
            categoryTotals[category] += activity.durationHours;
        }
    });

    return categoryTotals;
}

// Per-phase energy and duration - Calculate metrics for each day phase
function calculatePhaseMetrics() {
    const phaseMetrics = {
        morning: { duration: 0, energy: 0 },
        afternoon: { duration: 0, energy: 0 },
        evening: { duration: 0, energy: 0 }
    };

    timelineActivities.forEach(timelineActivity => {
        const activity = activities.find(a => a.id === timelineActivity.id);
        if (!activity) return;

        const startHour = timelineActivity.startTime;
        const duration = timelineActivity.duration;
        const phase = getPhaseForHour(startHour);

        if (phase && phaseMetrics[phase]) {
            // Add duration (only count the portion within this phase)
            // For simplicity, if activity starts in a phase, we count its full duration in that phase
            // Activities spanning multiple phases are counted in the starting phase
            phaseMetrics[phase].duration += duration;
            
            // Add energy score
            const energyScore = getEnergyScore(activity.energyLevel);
            phaseMetrics[phase].energy += energyScore;
        }
    });

    return phaseMetrics;
}

// Category distribution analytics - Generate descriptive label
function generateDayLabel(categoryTotals, totalHours) {
    if (totalHours === 0) {
        return 'No activities planned yet';
    }

    // Find the category with the highest percentage
    let maxCategory = null;
    let maxPercentage = 0;

    for (const [category, hours] of Object.entries(categoryTotals)) {
        const percentage = (hours / totalHours) * 100;
        if (percentage > maxPercentage) {
            maxPercentage = percentage;
            maxCategory = category;
        }
    }

    // Generate label based on dominant category
    if (maxPercentage > 50) {
        const labels = {
            'Nature': 'Nature-focused day 🌿',
            'Food': 'Food-heavy day 🍣',
            'Culture': 'Culture-focused day 🏛️',
            'Shopping': 'Shopping-focused day 🛍️',
            'Must-see': 'Landmark-focused day 📸'
        };
        return labels[maxCategory] || `${maxCategory}-focused day`;
    } else {
        return 'Balanced day 🌈';
    }
}

// Travel-aware gap and light-day warnings - Detect gaps between activities
function detectShortGaps() {
    if (timelineActivities.length < 2) {
        return false;
    }

    // Sort activities by start time
    const sortedActivities = [...timelineActivities].sort((a, b) => a.startTime - b.startTime);

    for (let i = 1; i < sortedActivities.length; i++) {
        const previous = sortedActivities[i - 1];
        const current = sortedActivities[i];

        const previousEnd = previous.startTime + previous.duration;
        const gap = current.startTime - previousEnd;

        // Convert gap to hours (0.5 = 30 minutes)
        if (gap < 0.5) {
            return true; // Gap is less than 30 minutes
        }
    }

    return false;
}

// Travel-aware gap and light-day warnings - Detect continuous high-energy segments
function detectLongHighEnergySegments() {
    if (timelineActivities.length === 0) {
        return false;
    }

    // Sort activities by start time
    const sortedActivities = [...timelineActivities].sort((a, b) => a.startTime - b.startTime);

    let currentSegmentStart = null;
    let currentSegmentDuration = 0;

    for (let i = 0; i < sortedActivities.length; i++) {
        const activity = activities.find(a => a.id === sortedActivities[i].id);
        if (!activity) continue;

        const isHighEnergy = activity.energyLevel === 'Medium' || activity.energyLevel === 'High';

        if (isHighEnergy) {
            if (currentSegmentStart === null) {
                // Start new segment
                currentSegmentStart = sortedActivities[i].startTime;
                currentSegmentDuration = sortedActivities[i].duration;
            } else {
                // Check if this activity continues the segment (no gap or small gap)
                const previous = sortedActivities[i - 1];
                const previousEnd = previous.startTime + previous.duration;
                const gap = sortedActivities[i].startTime - previousEnd;

                if (gap <= 1) { // Allow up to 1 hour gap
                    currentSegmentDuration += gap + sortedActivities[i].duration;
                } else {
                    // Break in segment, check if previous segment was too long
                    if (currentSegmentDuration > 4) {
                        return true;
                    }
                    // Start new segment
                    currentSegmentStart = sortedActivities[i].startTime;
                    currentSegmentDuration = sortedActivities[i].duration;
                }
            }
        } else {
            // Low energy activity, check if previous segment was too long
            if (currentSegmentStart !== null && currentSegmentDuration > 4) {
                return true;
            }
            currentSegmentStart = null;
            currentSegmentDuration = 0;
        }
    }

    // Check final segment
    if (currentSegmentDuration > 4) {
        return true;
    }

    return false;
}

// Update day summary analytics - Render category distribution and warnings
function updateDaySummary() {
    const summaryContent = document.getElementById('daySummaryContent');
    if (!summaryContent) return;

    const categoryTotals = calculateCategoryDistribution();
    const totalHours = timelineActivities.reduce((sum, activity) => sum + activity.duration, 0);

    // Generate category breakdown text
    const categoryEntries = Object.entries(categoryTotals);
    let breakdownText = '';
    
    if (categoryEntries.length === 0) {
        breakdownText = 'No activities planned';
    } else {
        breakdownText = categoryEntries
            .map(([category, hours]) => `${category}: ${hours}h`)
            .join(', ');
    }

    // Generate descriptive label
    const dayLabel = generateDayLabel(categoryTotals, totalHours);

    // Per-phase energy and duration - Calculate phase metrics
    const phaseMetrics = calculatePhaseMetrics();

    // Check for warnings
    const hasShortGaps = detectShortGaps();
    const hasLongHighEnergySegment = detectLongHighEnergySegments();
    const isLightDay = totalHours < 3;

    // Build HTML
    let html = `
        <p class="day-label">${dayLabel}</p>
        <div class="category-breakdown">
            <p class="breakdown-text">${breakdownText}</p>
            <div class="category-bars">
    `;

    // Add simple bar chart
    if (totalHours > 0) {
        categoryEntries.forEach(([category, hours]) => {
            const percentage = (hours / totalHours) * 100;
            html += `
                <div class="category-bar-item">
                    <span class="category-bar-label">${category}</span>
                    <div class="category-bar-container">
                        <div class="category-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                    <span class="category-bar-value">${hours}h</span>
                </div>
            `;
        });
    }

    html += `
            </div>
        </div>
        <div class="phase-metrics">
            <h4>Per-Phase Summary</h4>
            <div class="phase-metrics-list">
                <div class="phase-metric-item">
                    <span class="phase-metric-label">🌅 Morning:</span>
                    <span class="phase-metric-value">${phaseMetrics.morning.duration}h, energy ${phaseMetrics.morning.energy}</span>
                </div>
                <div class="phase-metric-item">
                    <span class="phase-metric-label">☀️ Afternoon:</span>
                    <span class="phase-metric-value">${phaseMetrics.afternoon.duration}h, energy ${phaseMetrics.afternoon.energy}</span>
                </div>
                <div class="phase-metric-item">
                    <span class="phase-metric-label">🌙 Evening:</span>
                    <span class="phase-metric-value">${phaseMetrics.evening.duration}h, energy ${phaseMetrics.evening.energy}</span>
                </div>
            </div>
        </div>
        <div class="summary-warnings">
    `;

    // Add warnings
    if (hasShortGaps) {
        html += '<p class="summary-warning">⚠ Some gaps between activities may be too short for travel time.</p>';
    }

    if (hasLongHighEnergySegment) {
        html += '<p class="summary-warning">⚠ Consider adding a break between intense activities.</p>';
    }

    if (isLightDay) {
        html += '<p class="summary-info">ℹ This is a very light day. It might feel too empty unless you prefer to relax.</p>';
    }

    html += '</div>';

    summaryContent.innerHTML = html;
}

// Modal for selecting start time - Open modal
function openAddModal(activityId) {
    currentActivity = activities.find(a => a.id === activityId);
    
    if (!currentActivity) return;

    const modal = document.getElementById('modalOverlay');
    const activityNameElement = document.getElementById('modalActivityName');
    const startTimeSelect = document.getElementById('startTimeSelect');

    // Set activity name
    activityNameElement.textContent = currentActivity.name;

    // Generate time options (8:00 to 20:00, considering activity duration)
    startTimeSelect.innerHTML = '';
    const maxStartTime = 21 - currentActivity.durationHours; // Ensure activity ends by 21:00

    for (let hour = 8; hour <= maxStartTime; hour++) {
        const option = document.createElement('option');
        option.value = hour;
        option.textContent = formatTime(hour);
        startTimeSelect.appendChild(option);
    }

    modal.style.display = 'flex';
}

// Modal for selecting start time - Setup event listeners
function setupModalListeners() {
    const modal = document.getElementById('modalOverlay');
    const confirmBtn = document.getElementById('confirmAddBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const startTimeSelect = document.getElementById('startTimeSelect');

    confirmBtn.addEventListener('click', function() {
        if (currentActivity) {
            const startTime = parseInt(startTimeSelect.value);
            addActivityToTimeline(currentActivity, startTime);
        }
        closeModal();
    });

    cancelBtn.addEventListener('click', closeModal);

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Modal for selecting start time - Close modal
function closeModal() {
    const modal = document.getElementById('modalOverlay');
    modal.style.display = 'none';
    currentActivity = null;
}

// Add activity to timeline
function addActivityToTimeline(activity, startTime) {
    // Check for time conflicts
    const hasConflict = timelineActivities.some(existing => {
        const existingEnd = existing.startTime + existing.duration;
        const newEnd = startTime + activity.durationHours;
        
        // Check if times overlap
        return (startTime < existingEnd && newEnd > existing.startTime);
    });

    if (hasConflict) {
        alert('This time slot conflicts with an existing activity. Please choose a different time.');
        return;
    }

    // Add activity to timeline
    timelineActivities.push({
        id: activity.id,
        name: activity.name,
        duration: activity.durationHours,
        startTime: startTime
    });

    renderTimelineActivities();
    updateTotalHours();
}

// Remove activity from timeline
function removeActivity(activityId) {
    timelineActivities = timelineActivities.filter(a => a.id !== activityId);
    renderTimelineActivities();
    updateTotalHours();
}

// My Activities section - Setup event listeners and initial render
function setupMyActivities() {
    const searchInput = document.getElementById('activitySearchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const newActivityBtn = document.getElementById('newActivityBtn');
    const newActivityForm = document.getElementById('newActivityForm');
    const cancelNewActivityBtn = document.getElementById('cancelNewActivityBtn');
    const newActivityModal = document.getElementById('newActivityModal');

    // Search and filter event listeners
    searchInput.addEventListener('input', renderMyActivities);
    categoryFilter.addEventListener('change', renderMyActivities);

    // New activity button
    newActivityBtn.addEventListener('click', function() {
        newActivityModal.style.display = 'flex';
        document.getElementById('activityNameInput').focus();
    });

    // Cancel new activity
    cancelNewActivityBtn.addEventListener('click', function() {
        closeNewActivityModal();
    });

    // Close modal when clicking outside
    newActivityModal.addEventListener('click', function(e) {
        if (e.target === newActivityModal) {
            closeNewActivityModal();
        }
    });

    // Form submission
    newActivityForm.addEventListener('submit', function(e) {
        e.preventDefault();
        createNewActivity();
    });

    // Initial render
    renderMyActivities();
}

// My Activities section - Render activity list with search and filter
function renderMyActivities() {
    const searchInput = document.getElementById('activitySearchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const activityList = document.getElementById('myActivitiesList');

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    // Filter activities
    let filteredActivities = activities.filter(activity => {
        const matchesSearch = activity.name.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === 'All' || activity.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    // Sort: starred first, then by name
    filteredActivities.sort((a, b) => {
        if (a.isStarred !== b.isStarred) {
            return b.isStarred - a.isStarred; // Starred items first
        }
        return a.name.localeCompare(b.name); // Then alphabetically
    });

    // Render activities
    activityList.innerHTML = '';

    if (filteredActivities.length === 0) {
        activityList.innerHTML = '<p class="no-activities">No activities found. Try adjusting your search or filters.</p>';
        return;
    }

    filteredActivities.forEach(activity => {
        const energyBadgeClass = `energy-badge energy-${activity.energyLevel.toLowerCase()}`;
        const card = document.createElement('div');
        card.className = 'activity-card my-activity-card';
        card.innerHTML = `
            <div class="activity-card-header">
                <span class="activity-name">${activity.name}</span>
                <span class="activity-duration">${activity.durationHours}h</span>
            </div>
            <div class="activity-card-body">
                <div class="activity-card-meta">
                    <span class="activity-category">${activity.category}</span>
                    <span class="${energyBadgeClass}" title="Energy level: ${activity.energyLevel}">${activity.energyLevel}</span>
                </div>
                <button class="btn-star ${activity.isStarred ? 'starred' : ''}" onclick="toggleStar(${activity.id})" title="${activity.isStarred ? 'Unstar' : 'Star'}">
                    ${activity.isStarred ? '★' : '☆'}
                </button>
            </div>
        `;
        activityList.appendChild(card);
    });
}

// My Activities section - Toggle star status
function toggleStar(activityId) {
    const activity = activities.find(a => a.id === activityId);
    if (activity) {
        activity.isStarred = !activity.isStarred;
        renderMyActivities();
        // Also update Plan Day if it's visible
        renderActivityLibrary();
    }
}

// My Activities section - Create new activity
function createNewActivity() {
    const nameInput = document.getElementById('activityNameInput');
    const durationInput = document.getElementById('activityDurationInput');
    const categorySelect = document.getElementById('activityCategorySelect');
    const noteInput = document.getElementById('activityNoteInput');
    const energyLevelSelect = document.getElementById('activityEnergyLevelSelect');

    const name = nameInput.value.trim();
    const durationHours = parseFloat(durationInput.value);
    const category = categorySelect.value;
    const energyLevel = energyLevelSelect ? energyLevelSelect.value : 'Medium';
    const note = noteInput.value.trim();

    // Validation
    if (!name || !durationHours || !category) {
        alert('Please fill in all required fields.');
        return;
    }

    if (durationHours <= 0) {
        alert('Duration must be greater than 0.');
        return;
    }

    // Create new activity
    const newActivity = {
        id: nextActivityId++,
        name: name,
        durationHours: durationHours,
        category: category,
        energyLevel: energyLevel,
        isStarred: false,
        note: note || undefined
    };

    // Add to shared activities array
    activities.push(newActivity);

    // Re-render both sections
    renderMyActivities();
    renderActivityLibrary();

    // Close modal and reset form
    closeNewActivityModal();
}

// My Activities section - Close new activity modal
function closeNewActivityModal() {
    const modal = document.getElementById('newActivityModal');
    const form = document.getElementById('newActivityForm');
    modal.style.display = 'none';
    form.reset();
}

// Trip Styles section - Apply template to timeline
function applyTripStyle(styleKey) {
    const template = tripStyleTemplates[styleKey];
    
    if (!template) {
        console.error('Invalid trip style template:', styleKey);
        return;
    }

    // Check if timeline already has activities
    if (timelineActivities.length > 0) {
        const confirmed = confirm(
            `This will replace your current ${timelineActivities.length} planned activity/activities. Do you want to continue?`
        );
        if (!confirmed) {
            return;
        }
    }

    // Clear current timeline
    timelineActivities = [];

    // Add template activities to timeline
    template.activities.forEach(templateActivity => {
        // Find the activity in the shared data
        const activity = activities.find(a => a.id === templateActivity.id);
        
        if (!activity) {
            console.warn('Activity not found:', templateActivity.id);
            return;
        }

        // Convert start time string (e.g., "09:00") to hour number (e.g., 9)
        const startTimeParts = templateActivity.startTime.split(':');
        const startHour = parseInt(startTimeParts[0], 10);

        // Add to timeline
        timelineActivities.push({
            id: activity.id,
            name: activity.name,
            duration: activity.durationHours,
            startTime: startHour
        });
    });

    // Sort timeline by start time
    timelineActivities.sort((a, b) => a.startTime - b.startTime);

    // Re-render timeline
    renderTimelineActivities();
    updateTotalHours();

    // Switch to Plan Day tab
    switchToPlanDayTab();
}

// Trip Styles section - Switch to Plan Day tab after applying template
function switchToPlanDayTab() {
    const planDayTab = document.querySelector('.nav-tab[data-section="plan-day-section"]');
    const planDaySection = document.getElementById('plan-day-section');
    const allTabs = document.querySelectorAll('.nav-tab');
    const allSections = document.querySelectorAll('.content-section');

    // Remove active class from all tabs
    allTabs.forEach(tab => tab.classList.remove('active'));

    // Add active class to Plan Day tab
    planDayTab.classList.add('active');

    // Hide all sections
    allSections.forEach(section => {
        section.style.display = 'none';
    });

    // Show Plan Day section
    planDaySection.style.display = 'block';

    // Scroll to top of section
    planDaySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// My Itineraries section - Setup event listeners
function setupItineraries() {
    const saveDayBtn = document.getElementById('saveDayBtn');
    const saveItineraryForm = document.getElementById('saveItineraryForm');
    const cancelSaveItineraryBtn = document.getElementById('cancelSaveItineraryBtn');
    const saveItineraryModal = document.getElementById('saveItineraryModal');

    // Save day button
    saveDayBtn.addEventListener('click', function() {
        if (timelineActivities.length === 0) {
            alert('Please add some activities to your timeline before saving.');
            return;
        }
        saveItineraryModal.style.display = 'flex';
        document.getElementById('itineraryTitleInput').focus();
    });

    // Cancel save itinerary
    cancelSaveItineraryBtn.addEventListener('click', function() {
        closeSaveItineraryModal();
    });

    // Close modal when clicking outside
    saveItineraryModal.addEventListener('click', function(e) {
        if (e.target === saveItineraryModal) {
            closeSaveItineraryModal();
        }
    });

    // Form submission
    saveItineraryForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveCurrentDayAsItinerary();
    });

    // Initial render
    renderItineraries();
}

// My Itineraries section - Save current day as itinerary
function saveCurrentDayAsItinerary() {
    const titleInput = document.getElementById('itineraryTitleInput');
    const cityInput = document.getElementById('itineraryCityInput');

    const title = titleInput.value.trim();
    const city = cityInput.value.trim() || 'Honolulu';

    if (!title) {
        alert('Please enter an itinerary title.');
        return;
    }

    // Create a deep copy of the current timeline activities
    // This ensures we don't modify the original when loading/duplicating
    const plannedActivities = timelineActivities.map(activity => ({
        id: activity.id,
        name: activity.name,
        duration: activity.duration,
        startTime: activity.startTime
    }));

    // Include tripDate when saving an itinerary
    // Get trip date from date picker (defaults to today if not set)
    const tripDate = currentTripDate || new Date().toISOString().split('T')[0];

    // Create new itinerary object
    const newItinerary = {
        id: nextItineraryId++,
        title: title,
        city: city,
        createdAt: new Date().toISOString(),
        tripDate: tripDate, // Store trip date in YYYY-MM-DD format
        plannedActivities: plannedActivities
    };

    // Add to saved itineraries array
    savedItineraries.push(newItinerary);

    // Re-render itineraries list
    renderItineraries();

    // Close modal and reset form
    closeSaveItineraryModal();

    // Show success message
    alert(`Itinerary "${title}" saved successfully!`);
}

// My Itineraries section - Close save itinerary modal
function closeSaveItineraryModal() {
    const modal = document.getElementById('saveItineraryModal');
    const form = document.getElementById('saveItineraryForm');
    modal.style.display = 'none';
    form.reset();
    // Reset city to default
    document.getElementById('itineraryCityInput').value = 'Honolulu';
}

// My Itineraries section - Render itineraries list
function renderItineraries() {
    const itinerariesList = document.getElementById('itinerariesList');
    const noItinerariesMessage = document.getElementById('noItinerariesMessage');

    if (savedItineraries.length === 0) {
        itinerariesList.innerHTML = '';
        noItinerariesMessage.style.display = 'block';
        return;
    }

    noItinerariesMessage.style.display = 'none';

    // Sort by creation date (newest first)
    const sortedItineraries = [...savedItineraries].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    itinerariesList.innerHTML = '';

    sortedItineraries.forEach(itinerary => {
        // Calculate summary stats
        const totalActivities = itinerary.plannedActivities.length;
        const totalHours = itinerary.plannedActivities.reduce((sum, activity) => sum + activity.duration, 0);
        
        // Format date
        const createdDate = new Date(itinerary.createdAt);
        const formattedDate = createdDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        // Display trip date - Use tripDate if available, otherwise fall back to createdAt date
        // For older items without tripDate, show the date from createdAt
        let tripDateDisplay = 'Date: (not set)';
        if (itinerary.tripDate) {
            const tripDateObj = new Date(itinerary.tripDate);
            tripDateDisplay = `Date: ${tripDateObj.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            })}`;
        } else if (itinerary.createdAt) {
            // Fallback to createdAt for older items
            tripDateDisplay = `Date: ${formattedDate}`;
        }

        const card = document.createElement('div');
        card.className = 'itinerary-card';
        card.innerHTML = `
            <div class="itinerary-card-header">
                <h3>${itinerary.title}</h3>
                <span class="itinerary-city">${itinerary.city}</span>
            </div>
            <div class="itinerary-card-body">
                <p class="itinerary-date">${tripDateDisplay}</p>
                <p class="itinerary-date">Created: ${formattedDate}</p>
                <p class="itinerary-summary">Total activities: ${totalActivities}, Total hours: ${totalHours}h</p>
            </div>
            <div class="itinerary-card-actions">
                <button class="btn btn-primary" onclick="loadItinerary(${itinerary.id})">View / Load</button>
                <button class="btn btn-secondary" onclick="duplicateItinerary(${itinerary.id})">Duplicate</button>
                <button class="btn btn-delete" onclick="deleteItinerary(${itinerary.id})">🗑 Delete</button>
            </div>
        `;
        itinerariesList.appendChild(card);
    });
}

// My Itineraries section - Load itinerary into timeline
function loadItinerary(itineraryId) {
    const itinerary = savedItineraries.find(i => i.id === itineraryId);

    if (!itinerary) {
        console.error('Itinerary not found:', itineraryId);
        return;
    }

    // Check if timeline already has activities
    if (timelineActivities.length > 0) {
        const confirmed = confirm(
            `This will replace your current ${timelineActivities.length} planned activity/activities. Do you want to continue?`
        );
        if (!confirmed) {
            return;
        }
    }

    // Clear current timeline
    timelineActivities = [];

    // Create a deep copy of planned activities and add to timeline
    itinerary.plannedActivities.forEach(activity => {
        timelineActivities.push({
            id: activity.id,
            name: activity.name,
            duration: activity.duration,
            startTime: activity.startTime
        });
    });

    // Sort timeline by start time
    timelineActivities.sort((a, b) => a.startTime - b.startTime);

    // Sync tripDate into the date picker when loading an itinerary
    const datePicker = document.getElementById('trip-date-picker');
    if (datePicker && itinerary.tripDate) {
        datePicker.value = itinerary.tripDate;
        currentTripDate = itinerary.tripDate;
    } else if (datePicker && itinerary.createdAt) {
        // Fallback to createdAt date if tripDate is not available
        const fallbackDate = new Date(itinerary.createdAt).toISOString().split('T')[0];
        datePicker.value = fallbackDate;
        currentTripDate = fallbackDate;
    }

    // Re-render timeline and update metrics
    renderTimelineActivities();
    updateTotalHours();

    // Switch to Plan Day tab
    switchToPlanDayTab();
}

// My Itineraries section - Duplicate itinerary
function duplicateItinerary(itineraryId) {
    const itinerary = savedItineraries.find(i => i.id === itineraryId);

    if (!itinerary) {
        console.error('Itinerary not found:', itineraryId);
        return;
    }

    // Create a deep copy of the itinerary
    const duplicatedActivities = itinerary.plannedActivities.map(activity => ({
        id: activity.id,
        name: activity.name,
        duration: activity.duration,
        startTime: activity.startTime
    }));

    // Create new itinerary with copied data
    // Include tripDate when duplicating (use current date picker value or copy original)
    const tripDate = currentTripDate || itinerary.tripDate || new Date().toISOString().split('T')[0];
    
    const newItinerary = {
        id: nextItineraryId++,
        title: `${itinerary.title} (Copy)`,
        city: itinerary.city,
        createdAt: new Date().toISOString(),
        tripDate: tripDate,
        plannedActivities: duplicatedActivities
    };

    // Add to saved itineraries array
    savedItineraries.push(newItinerary);

    // Re-render itineraries list
    renderItineraries();
}

// Delete itinerary by id - Handle Delete button click in My Itineraries
function deleteItinerary(itineraryId) {
    const itinerary = savedItineraries.find(i => i.id === itineraryId);

    if (!itinerary) {
        console.error('Itinerary not found:', itineraryId);
        return;
    }

    // Show confirmation dialog
    const confirmed = confirm(
        `Are you sure you want to delete "${itinerary.title}"? This action cannot be undone.`
    );

    if (!confirmed) {
        return; // User cancelled, do nothing
    }

    // Remove itinerary from saved itineraries array
    savedItineraries = savedItineraries.filter(i => i.id !== itineraryId);

    // Re-render itineraries list (will show empty state if no itineraries remain)
    renderItineraries();
}

// Utility function to format time (8 -> "8:00 AM", 13 -> "1:00 PM")
function formatTime(hour) {
    if (hour === 0) return '12:00 AM';
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return '12:00 PM';
    return `${hour - 12}:00 PM`;
}

