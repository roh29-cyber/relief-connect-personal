import React, { useState, useEffect, useRef } from 'react'
import { AlertTriangle, Radio, MapPin, Clock, Filter, RefreshCw, Globe, Navigation } from 'lucide-react'

// --- MOCK DEPENDENCIES (Inlined to ensure functionality) ---

const useLanguage = () => {
  return {
    t: {
      live: {
        title: 'Live Updates',
        desc: 'Real-time disaster alerts and safety warnings for India',
        lastUpdated: 'Last updated',
        refresh: 'Refresh',
        filterLabel: 'Filter by Severity:',
        noAlertsAll: 'No active alerts at the moment.',
        noAlertsSeverity: (s) => `No ${s} severity alerts found.`,
        sampleAlerts: [] 
      }
    }
  }
}

const useAuth = () => {
  // Mocking a user location. In production, this would come from GPS or profile.
  return {
    userLocation: { place: 'Hyderabad' } 
  }
}

const useDatabase = () => {
  const executeQuery = async (query, params) => {
    return { success: true, data: [] } 
  }
  return { executeQuery }
}

// --- CONSTANTS & DATA MAPPING ---

// Map of States to their major Cities for smarter filtering
const STATE_CITY_MAP = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad', 'Solapur'],
  'Karnataka': ['Bengaluru', 'Bangalore', 'Mysore', 'Hubballi', 'Mangalore'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Vellore'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Siliguri'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Varanasi', 'Noida'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Udaipur'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur'],
  'Bihar': ['Patna', 'Gaya', 'Muzaffarpur'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Chandigarh'],
  'Haryana': ['Gurgaon', 'Gurugram', 'Faridabad', 'Chandigarh'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Puri'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode'],
  'Assam': ['Guwahati', 'Silchar'],
  'Delhi': ['New Delhi', 'Noida', 'Gurgaon', 'Ghaziabad', 'Faridabad'] // NCR Handling
};

const INDIAN_LOCATIONS = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 
  'Uttarakhand', 'West Bengal', 'Delhi', 'Mumbai', 'Chennai', 'Kolkata', 'Bengaluru', 
  'Hyderabad', 'Ahmedabad', 'Pune', 'Jaipur', 'Lucknow', 'Chandigarh', 'Jammu', 'Srinagar', 'Ladakh'
].sort();

// --- FUNCTIONAL MAP COMPONENT ---

const AlertsMap = ({ alerts, userLocation }) => {
  // Coordinate mapping for major Indian cities/regions (Approx % from Top, Left of the map image)
  const cityCoords = {
    'delhi': { top: 28, left: 30 },
    'new delhi': { top: 28, left: 30 },
    'mumbai': { top: 58, left: 18 },
    'maharashtra': { top: 55, left: 22 },
    'chennai': { top: 78, left: 38 },
    'tamil nadu': { top: 80, left: 35 },
    'kolkata': { top: 45, left: 68 },
    'west bengal': { top: 42, left: 65 },
    'bengaluru': { top: 74, left: 28 },
    'bangalore': { top: 74, left: 28 },
    'karnataka': { top: 70, left: 25 },
    'hyderabad': { top: 62, left: 32 },
    'telangana': { top: 60, left: 32 },
    'ahmedabad': { top: 45, left: 15 },
    'gujarat': { top: 45, left: 12 },
    'jaipur': { top: 35, left: 25 },
    'rajasthan': { top: 35, left: 20 },
    'lucknow': { top: 35, left: 45 },
    'uttar pradesh': { top: 32, left: 45 },
    'bhubaneswar': { top: 55, left: 55 },
    'odisha': { top: 55, left: 52 },
    'guwahati': { top: 35, left: 82 },
    'assam': { top: 35, left: 85 },
    'srinagar': { top: 12, left: 25 },
    'jammu': { top: 15, left: 25 },
    'kashmir': { top: 10, left: 28 },
    'thiruvananthapuram': { top: 88, left: 30 },
    'kerala': { top: 85, left: 28 },
    'bhopal': { top: 48, left: 32 },
    'madhya pradesh': { top: 48, left: 35 },
    'shimla': { top: 22, left: 30 },
    'himachal': { top: 20, left: 30 },
    'dehradun': { top: 25, left: 32 },
    'uttarakhand': { top: 24, left: 35 },
    'patna': { top: 38, left: 58 },
    'bihar': { top: 36, left: 55 },
    'ranchi': { top: 45, left: 55 },
    'jharkhand': { top: 45, left: 55 },
    'raipur': { top: 50, left: 45 },
    'chhattisgarh': { top: 52, left: 48 },
    'panaji': { top: 68, left: 20 },
    'goa': { top: 68, left: 20 },
    'andhra pradesh': { top: 70, left: 35 },
    'punjab': { top: 22, left: 25 },
    'haryana': { top: 26, left: 28 },
    'ladakh': { top: 8, left: 30 }
  }

  const getPosition = (locationName) => {
    if (!locationName) return null
    const lowerName = locationName.toLowerCase()
    
    if (cityCoords[lowerName]) return cityCoords[lowerName]
    
    for (const city in cityCoords) {
      if (lowerName.includes(city)) return cityCoords[city]
    }
    
    return null 
  }

  const mappedAlerts = alerts.map(alert => {
    const pos = getPosition(alert.location)
    return { ...alert, pos }
  }).filter(a => a.pos !== null)

  const userPos = userLocation && userLocation.place ? getPosition(userLocation.place) : null;

  return (
    <div className="card p-0 overflow-hidden mb-6 relative border border-neutral-300 dark:border-neutral-700 shadow-lg">
      <div className="p-4 border-b border-neutral-200 dark:border-neutral-700 flex justify-between items-center bg-neutral-50 dark:bg-neutral-900">
        <h3 className="font-semibold text-neutral-700 dark:text-neutral-200 flex items-center">
          <Globe className="w-4 h-4 mr-2" />
          Disaster Impact Map
        </h3>
        <span className="text-xs text-neutral-500">
          {mappedAlerts.length} alerts mapped 
          {userPos && " • You are visible"}
        </span>
      </div>
      
      {/* Map Container */}
      <div className="relative w-full h-[500px] bg-[#A5C2DB] overflow-hidden group">
        
        {/* India Map Image - Using a Relief Map for better visibility */}
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/India_relief_location_map.jpg/622px-India_relief_location_map.jpg" 
          alt="Map of India"
          className="absolute w-full h-full object-cover opacity-90 mix-blend-multiply"
          style={{ objectPosition: 'center 20%' }} 
        />
        
        {/* Grid overlay for tech feel */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

        {/* User Location Pin */}
        {userPos && (
          <div
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center"
            style={{ top: `${userPos.top}%`, left: `${userPos.left}%` }}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-blue-500 rounded-full animate-ping opacity-75"></div>
              <Navigation className="w-6 h-6 text-blue-600 fill-current drop-shadow-md" />
            </div>
            <span className="text-[10px] font-bold bg-white/90 px-1 rounded text-blue-800 mt-1 shadow-sm">You</span>
          </div>
        )}

        {/* Alert Dots */}
        {mappedAlerts.map((alert, idx) => (
          <div
            key={alert.id || idx}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group/dot"
            style={{ 
              top: `${alert.pos.top}%`, 
              left: `${alert.pos.left}%`,
              zIndex: 10
            }}
          >
            {/* Pulse Effect for High Severity */}
            {(alert.severity === 'critical' || alert.severity === 'high') && (
              <div className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                alert.severity === 'critical' ? 'bg-red-500' : 'bg-orange-500'
              }`}></div>
            )}
            
            {/* Dot */}
            <div className={`relative w-3 h-3 md:w-4 md:h-4 rounded-full border-2 border-white shadow-lg ${
              alert.severity === 'critical' ? 'bg-red-600' :
              alert.severity === 'high' ? 'bg-orange-500' :
              alert.severity === 'medium' ? 'bg-yellow-500' :
              'bg-blue-500'
            }`}></div>

            {/* Tooltip on Hover */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 bg-white dark:bg-neutral-800 p-2 rounded shadow-xl text-xs opacity-0 group-hover/dot:opacity-100 transition-opacity pointer-events-none z-30 border border-neutral-200 dark:border-neutral-600">
              <div className="font-bold text-neutral-900 dark:text-white truncate">{alert.location}</div>
              <div className={`text-[10px] font-bold uppercase mb-1 ${
                alert.severity === 'critical' ? 'text-red-600' :
                alert.severity === 'high' ? 'text-orange-600' :
                alert.severity === 'medium' ? 'text-yellow-600' :
                'text-blue-600'
              }`}>
                {alert.severity} Severity
              </div>
              <div className="text-neutral-600 dark:text-neutral-400 line-clamp-2">
                {alert.title}
              </div>
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-neutral-900/90 p-3 rounded-lg shadow-lg backdrop-blur-sm border border-neutral-200 dark:border-neutral-700 text-xs">
          <div className="font-semibold mb-2 text-neutral-800 dark:text-neutral-200">Severity Levels</div>
          <div className="space-y-1.5">
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-600 mr-2"></span>Critical</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-orange-500 mr-2"></span>High</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></span>Medium</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>Low/Info</div>
            {userPos && <div className="flex items-center border-t border-gray-300 pt-1 mt-1"><Navigation className="w-3 h-3 text-blue-600 mr-2" /> You</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

// --- MAIN COMPONENT ---

const LiveUpdates = () => {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedRegion, setSelectedRegion] = useState('all') // Default to 'all' India
  const [lastUpdated, setLastUpdated] = useState(new Date())
  
  const { executeQuery } = useDatabase()
  const { t } = useLanguage()
  const { userLocation } = useAuth()
  const lastSeenAlertIdsRef = useRef(new Set())

  const severityColors = {
    critical: 'bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-700 text-red-800 dark:text-red-200',
    high: 'bg-orange-100 dark:bg-orange-900/20 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200',
    medium: 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200',
    low: 'bg-blue-100 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200'
  }

  const severityIcons = {
    critical: '🚨',
    high: '⚠️',
    medium: '⚡',
    low: 'ℹ️'
  }

  useEffect(() => {
    loadAlerts()
    const interval = setInterval(loadAlerts, 30000)
    return () => clearInterval(interval)
  }, [])

  // Removed automatic user location selection effect to keep default view as "All India"

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
  }, [])

  const loadAlerts = async () => {
    try {
      await ensureDataFreshness()

      const storedAlerts = localStorage.getItem('disaster_alerts_data')
      let parsedAlerts = storedAlerts ? JSON.parse(storedAlerts) : []

      const severityOrder = { critical: 1, high: 2, medium: 3, low: 4 }
      parsedAlerts.sort((a, b) => {
        const sevDiff = (severityOrder[a.severity] || 4) - (severityOrder[b.severity] || 4)
        if (sevDiff !== 0) return sevDiff
        return new Date(b.created_at) - new Date(a.created_at)
      })

      notifyForNewCriticalHigh(parsedAlerts)
      setAlerts(parsedAlerts)
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Error loading alerts:', error)
    } finally {
      setLoading(false)
    }
  }

  const notifyForNewCriticalHigh = (newAlerts) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const newImportant = newAlerts.filter(a => (a.severity === 'critical' || a.severity === 'high') && !lastSeenAlertIdsRef.current.has(a.title)) 
    newImportant.forEach(a => {
      new Notification(`${a.severity.toUpperCase()} Alert: ${a.title}`, {
        body: `${a.location} • ${a.source}`,
      })
      lastSeenAlertIdsRef.current.add(a.title)
    })
  }

  const analyzeAlertContent = (title, desc) => {
    const text = (title + ' ' + desc).toLowerCase()
    
    let severity = 'low'
    if (text.includes('red alert') || text.includes('critical') || text.includes('death') || text.includes('emergency') || text.includes('earthquake')) severity = 'critical'
    else if (text.includes('orange alert') || text.includes('severe') || text.includes('warning') || text.includes('evacuate')) severity = 'high'
    else if (text.includes('yellow alert') || text.includes('watch') || text.includes('caution')) severity = 'medium'

    let type = 'General'
    if (text.includes('rain') || text.includes('flood')) type = 'Flood'
    else if (text.includes('quake') || text.includes('tremor')) type = 'Earthquake'
    else if (text.includes('cyclone') || text.includes('storm')) type = 'Cyclone'
    else if (text.includes('fire')) type = 'Wildfire'
    else if (text.includes('heat')) type = 'Heatwave'
    else if (text.includes('slide')) type = 'Landslide'

    // Default to India if specific logic fails
    let location = 'India';
    let isRelevant = false;

    // Check against our master list for specific matches
    for (const loc of INDIAN_LOCATIONS) {
      if (text.includes(loc.toLowerCase())) {
        location = loc; // Use properly cased name from list
        isRelevant = true;
        break; // Prioritize the first match
      }
    }

    // Fallback: check simply for "India" if no state/city found
    if (!isRelevant && text.includes('india')) isRelevant = true;

    return { severity, type, location, isRelevant }
  }

  const ensureDataFreshness = async () => {
    const lastFetchKey = 'disaster_alerts_last_fetch_ts'
    const lastFetch = localStorage.getItem(lastFetchKey)
    const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000
    const now = Date.now()

    const storedData = localStorage.getItem('disaster_alerts_data')
    const hasData = storedData && JSON.parse(storedData).length > 0

    if (!hasData || !lastFetch || (now - parseInt(lastFetch) > TWO_DAYS_MS)) {
      console.log('Fetching fresh disaster alerts from live feed...')
      
      try {
        const feedUrl = 'https://news.google.com/rss/search?q=India+natural+disaster+warning+alert+when:2d&hl=en-IN&gl=IN&ceid=IN:en'
        const response = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`)
        const data = await response.json()

        if (data.status === 'ok' && data.items.length > 0) {
          const processedAlerts = data.items.slice(0, 15).map((item, index) => {
            const { severity, type, location, isRelevant } = analyzeAlertContent(item.title, item.description)
            
            // Filter strict relevance
            if (!isRelevant && !item.title.toLowerCase().includes('india')) return null;

            return {
              id: `rss-${index}-${Date.now()}`,
              title: item.title,
              description: item.description.replace(/<[^>]*>?/gm, '').slice(0, 150) + '...',
              severity,
              location,
              alert_type: type,
              source: item.source || 'Google News',
              created_at: item.pubDate,
              link: item.link
            }
          }).filter(item => item !== null);

          localStorage.setItem('disaster_alerts_data', JSON.stringify(processedAlerts))
          localStorage.setItem(lastFetchKey, now.toString())
          console.log('Fresh alerts updated successfully.')
        } else {
          console.warn('No items found in feed.')
          if (!hasData) setSampleData()
        }
      } catch (err) {
        console.error('Failed to fetch live RSS:', err)
        if (!hasData) setSampleData()
      }
    }
  }

  const setSampleData = () => {
    const samples = [
      { id: 's1', title: 'Heavy Rain Forecast', description: 'Heavy rainfall predicted for coastal areas. Fishermen advised not to venture into the sea.', severity: 'medium', location: 'Chennai', alert_type: 'Flood', source: 'IMD', created_at: new Date().toISOString() },
      { id: 's2', title: 'Heatwave Warning', description: 'Temperatures expected to cross 45°C in northern districts.', severity: 'high', location: 'Delhi', alert_type: 'Heatwave', source: 'IMD', created_at: new Date().toISOString() },
      { id: 's3', title: 'Urban Flood Alert', description: 'Waterlogging reported in low-lying areas due to sudden downpour.', severity: 'medium', location: 'Hyderabad', alert_type: 'Flood', source: 'GHMC', created_at: new Date().toISOString() },
      { id: 's4', title: 'High Tide Warning', description: 'High tides expected along Marine Drive. Stay away from the shore.', severity: 'low', location: 'Mumbai', alert_type: 'Flood', source: 'BMC', created_at: new Date().toISOString() }
    ]
    localStorage.setItem('disaster_alerts_data', JSON.stringify(samples))
  }

  const filteredAlerts = alerts
    .filter(alert => filter === 'all' ? true : alert.severity === filter)
    .filter(alert => {
      if (selectedRegion && selectedRegion !== 'all') {
        // 1. Direct Match
        const directMatch = alert.location.toLowerCase().includes(selectedRegion.toLowerCase()) || 
                            selectedRegion.toLowerCase().includes(alert.location.toLowerCase());
        
        // 2. Hierarchy Match
        let stateMatch = false;
        const citiesInState = STATE_CITY_MAP[selectedRegion]; 
        if (citiesInState) {
          stateMatch = citiesInState.some(city => alert.location.toLowerCase().includes(city.toLowerCase()));
        }

        return directMatch || stateMatch;
      }
      return true
    })

  const handleRefresh = () => {
    localStorage.removeItem('disaster_alerts_last_fetch_ts')
    setLoading(true)
    loadAlerts()
  }

  return (
    <div className="space-y-6 p-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white flex items-center">
            <Radio className="h-8 w-8 mr-3 text-red-500" />
            {t.live.title}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            {t.live.desc}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-sm text-neutral-500 dark:text-neutral-400 hidden sm:block">
            {t.live.lastUpdated}: {lastUpdated.toLocaleTimeString()}
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center disabled:opacity-50 transition-colors text-sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {t.live.refresh}
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700">
        <div className="flex flex-wrap items-center gap-3">
          <Filter className="h-4 w-4 text-neutral-500" />
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hidden sm:inline">{t.live.filterLabel}</span>
          
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
            {['all', 'critical', 'high', 'medium', 'low'].map((severity) => (
              <button
                key={severity}
                onClick={() => setFilter(severity)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap ${
                  filter === severity
                    ? 'bg-blue-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                }`}
              >
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
              </button>
            ))}
          </div>
          
          <div className="ml-auto flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-grow sm:flex-grow-0">
              <MapPin className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-neutral-500" />
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="pl-7 pr-4 py-1.5 border rounded-lg bg-transparent text-sm dark:border-neutral-600 dark:text-white w-full focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="all">All Regions (India)</option>
                {/* User Location Option - Still available, but not auto-selected */}
                {userLocation && userLocation.place && (
                  <option value={userLocation.place} className="font-bold">📍 My Location ({userLocation.place})</option>
                )}
                <optgroup label="States & Cities">
                  {INDIAN_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </optgroup>
              </select>
            </div>
            {selectedRegion !== 'all' && (
              <button onClick={() => setSelectedRegion('all')} className="text-xs text-blue-600 hover:underline whitespace-nowrap">
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Active Alerts Count */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['critical', 'high', 'medium', 'low'].map((severity) => {
          const count = alerts.filter(alert => alert.severity === severity).length
          return (
            <div key={severity} className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 text-center">
              <div className="text-2xl mb-1">{severityIcons[severity]}</div>
              <div className="text-2xl font-bold text-neutral-900 dark:text-white">{count}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
                {severity} Alerts
              </div>
            </div>
          )
        })}
      </div>

      {/* Map - Using Relief Map for Visibility */}
      <AlertsMap alerts={alerts} userLocation={userLocation} />

      {/* Alerts List */}
      <div className="space-y-4">
        {loading && alerts.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
            <span className="text-neutral-600 dark:text-neutral-400">Loading live alerts...</span>
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 p-12 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 text-center">
            <AlertTriangle className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-neutral-900 dark:text-white mb-2">
              No active alerts {selectedRegion !== 'all' ? `in ${selectedRegion}` : 'in India'}
            </h3>
            <p className="text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
              {selectedRegion !== 'all' 
                ? `Great news! There are no active ${filter !== 'all' ? filter : ''} warnings reported for ${selectedRegion} at this time.`
                : `Great news! There are no active ${filter !== 'all' ? filter : ''} disaster warnings reported via the live feed at this time.`
              }
            </p>
            {selectedRegion !== 'all' && (
              <button 
                onClick={() => setSelectedRegion('all')}
                className="mt-4 text-blue-600 font-medium hover:text-blue-700"
              >
                View all India alerts
              </button>
            )}
          </div>
        ) : (
          filteredAlerts.map((alert, idx) => (
            <div
              key={alert.id || idx}
              className={`bg-white dark:bg-neutral-800 p-5 rounded-lg shadow-sm border-l-4 ${severityColors[alert.severity]} hover:shadow-md transition-shadow`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{severityIcons[alert.severity]}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white hover:underline cursor-pointer" onClick={() => alert.link && window.open(alert.link, '_blank')}>
                      {alert.title}
                    </h3>
                    <div className="flex items-center text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium mr-3 ${
                        alert.severity === 'critical' ? 'bg-red-600 text-white' :
                        alert.severity === 'high' ? 'bg-orange-600 text-white' :
                        alert.severity === 'medium' ? 'bg-yellow-600 text-white' :
                        'bg-blue-600 text-white'
                      }`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <span className="capitalize font-medium flex items-center">
                        {alert.alert_type}
                        {/* Highlight if alert matches user location */}
                        {userLocation && alert.location.toLowerCase().includes(userLocation.place.toLowerCase()) && (
                          <span className="ml-2 bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full border border-blue-200">
                            NEAR YOU
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-neutral-400 whitespace-nowrap ml-2">
                   {new Date(alert.created_at).toLocaleDateString()}
                </div>
              </div>
              
              <p className="text-neutral-700 dark:text-neutral-300 mb-4 text-sm leading-relaxed">
                {alert.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400 border-t border-neutral-100 dark:border-neutral-700 pt-3 mt-3">
                <div className="flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  <span>{alert.location}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  <span>{new Date(alert.created_at).toLocaleTimeString()}</span>
                </div>
                <div className="flex items-center">
                  <Radio className="h-3 w-3 mr-1" />
                  <span className="truncate max-w-[150px]">{alert.source}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Emergency Information */}
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-lg">
        <div className="flex items-start">
          <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 mr-3 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
              Emergency Information
            </h3>
            <div className="text-sm text-red-700 dark:text-red-300 space-y-1">
              <p>• For life-threatening emergencies in India, call <strong>112</strong> immediately</p>
              <p>• Follow official evacuation orders without delay</p>
              <p>• Stay tuned to local emergency broadcasts and district disaster response teams</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LiveUpdates