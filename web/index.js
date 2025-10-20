// HarperDB REST API configuration
const HARPERDB_URL = 'http://localhost:9926';

// Function to fetch events from HarperDB
async function fetchEvents() {
  try {
    // Try multiple approaches to get the data
    
    // First, try using SQL query
    const sqlResponse = await fetch(HARPERDB_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'sql',
        sql: 'SELECT * FROM data.Event WHERE archived = false OR archived IS NULL'
      })
    });

    if (sqlResponse.ok) {
      const sqlResult = await sqlResponse.json();
      if (Array.isArray(sqlResult)) {
        return sqlResult;
      }
    }

    // Fallback: Try search_by_conditions
    const searchResponse = await fetch(HARPERDB_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'search_by_conditions',
        schema: 'data',
        table: 'Event',
        conditions: []
      })
    });

    if (searchResponse.ok) {
      const searchResult = await searchResponse.json();
      if (Array.isArray(searchResult)) {
        return searchResult;
      }
    }

    // Final fallback: Try search_by_hash to get all records
    const hashResponse = await fetch(HARPERDB_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'search_by_hash',
        schema: 'data',
        table: 'Event',
        hash_values: ['*']
      })
    });

    if (hashResponse.ok) {
      const hashResult = await hashResponse.json();
      if (Array.isArray(hashResult)) {
        return hashResult;
      }
    }

    console.warn('No valid response format found, returning empty array');
    return [];

  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
}

// Function to filter events by category
function filterEventsByCategory(events, category) {
  return events.filter(event => event.category === category);
}

// Function to create event list item
function createEventListItem(event) {
  const li = document.createElement('li');
  li.innerHTML = `
    <strong>${event.name}</strong>
    ${event.description ? `<br><em>${event.description}</em>` : ''}
    ${event.location ? `<br>📍 Location: ${event.location}` : ''}
    ${event.start_time ? `<br>🕐 Start: ${new Date(event.start_time).toLocaleString()}` : ''}
    ${event.end_time ? `<br>🕑 End: ${new Date(event.end_time).toLocaleString()}` : ''}
    ${event.price ? `<br>💰 Price: $${event.price}` : ''}
    ${event.host ? `<br>🎯 Host: ${event.host}` : ''}
  `;
  return li;
}

// Function to populate events in their respective categories
function populateEvents(events) {
  const sportsUl = document.getElementById('sports');
  const gamesUl = document.getElementById('games');

  // Clear existing content
  sportsUl.innerHTML = '';
  gamesUl.innerHTML = '';

  // Filter and display sports events
  const sportsEvents = filterEventsByCategory(events, 'sports');
  if (sportsEvents.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No sports events found.';
    li.style.fontStyle = 'italic';
    li.style.color = '#666';
    sportsUl.appendChild(li);
  } else {
    sportsEvents.forEach(event => {
      sportsUl.appendChild(createEventListItem(event));
    });
  }

  // Filter and display games events
  const gamesEvents = filterEventsByCategory(events, 'games');
  if (gamesEvents.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No games events found.';
    li.style.fontStyle = 'italic';
    li.style.color = '#666';
    gamesUl.appendChild(li);
  } else {
    gamesEvents.forEach(event => {
      gamesUl.appendChild(createEventListItem(event));
    });
  }
}

// Function to load and display events
async function loadEvents() {
  try {
    // Show loading message
    const sportsUl = document.getElementById('sports');
    const gamesUl = document.getElementById('games');
    
    sportsUl.innerHTML = '<li style="font-style: italic; color: #666;">Loading sports events...</li>';
    gamesUl.innerHTML = '<li style="font-style: italic; color: #666;">Loading games events...</li>';

    // Fetch events from HarperDB
    const events = await fetchEvents();
    
    // Populate the UI with events
    populateEvents(events);
  } catch (error) {
    console.error('Error loading events:', error);
    
    // Show error message
    const sportsUl = document.getElementById('sports');
    const gamesUl = document.getElementById('games');
    
    sportsUl.innerHTML = '<li style="color: red;">Error loading sports events. Please try again.</li>';
    gamesUl.innerHTML = '<li style="color: red;">Error loading games events. Please try again.</li>';
  }
}

// Load events when the page loads
document.addEventListener('DOMContentLoaded', loadEvents);

