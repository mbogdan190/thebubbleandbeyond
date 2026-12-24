import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import places from '../content/outside.json';
import './outside.css';

const sections = ['Outside bubble', 'Random'];
const normalize = (text) => text.toLowerCase().replace(/[’']/g, '');
const mapsLink = (place) => 'https://www.google.com/maps/search/?api=1&query=' + place.point.join(',');

function PlaceMap({ results, focus }) {
  const container = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef(new Map());
  const clusters = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const map = L.map(container.current, { scrollWheelZoom: false, maxZoom: 19, minZoom: 3 });
    mapRef.current = map;
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    tiles.on('tileerror', () => setFailed(true));
    tiles.on('tileload', () => setFailed(false));
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = L.markerClusterGroup({
      maxClusterRadius: 36,
      showCoverageOnHover: false,
      iconCreateFunction: group => L.divIcon({
        className: 'tripCluster', html: String(group.getChildCount()), iconSize: [34, 34]
      })
    });
    const pins = new Map();
    for (const place of results) {
      if (!place.point) continue;
      const marker = L.marker(place.point, {
        title: place.name, alt: place.name,
        icon: L.divIcon({ className: 'tripPin', iconSize: [22, 22], iconAnchor: [11, 25], popupAnchor: [0, -22] })
      });
      const content = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = place.name;
      const link = document.createElement('a');
      link.href = mapsLink(place);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open in Google Maps ↗';
      content.append(name, document.createElement('br'), place.area, document.createElement('br'), link);
      marker.bindPopup(content);
      pins.set(place, marker);
      layer.addLayer(marker);
    }
    markers.current = pins;
    clusters.current = layer;
    if (pins.size) map.fitBounds(layer.getBounds(), { padding: [28, 28], maxZoom: 13, animate: false });
    else map.setView([28.5, -82], 6);
    map.addLayer(layer);
    return () => { map.removeLayer(layer); };
  }, [results]);

  useEffect(() => {
    if (!focus) return;
    const marker = markers.current.get(focus.place);
    if (!marker) return;
    container.current.scrollIntoView({ block: 'center' });
    mapRef.current.setView(focus.place.point, 17, { animate: false });
    clusters.current.zoomToShowLayer(marker, () => marker.openPopup());
  }, [focus]);

  return <>
    <div ref={container} className="tripMap" aria-label="Map of Florida destinations" role="region" />
    {failed && <p>Map tiles could not load. Use the Google Maps links in the list.</p>}
  </>;
}

export default function Outside() {
  const [query, setQuery] = useState('');
  const [section, setSection] = useState('All');
  const [focus, setFocus] = useState(null);
  const results = useMemo(() => places.filter(p =>
    (section === 'All' || section === p.section) &&
    normalize([p.name, p.area, p.description].join(' ')).includes(normalize(query.trim()))
  ), [query, section]);
  const pinCount = results.filter(p => p.point).length;

  return <main className="trips">
    <header>
      <span>FLORIDA DAY TRIPS &amp; GETAWAYS</span>
      <h1>Outside the Bubble</h1>
      <p>Find a spring to paddle, a place for lunch or a town to explore.</p>
    </header>
    <div className="tripFilters">
      <input type="search" placeholder="Search places, towns or activities" aria-label="Search destinations"
        value={query} onChange={e => { setQuery(e.target.value); setFocus(null); }} />
      <div>{['All', ...sections].map(s => <button key={s} aria-pressed={section === s}
        onClick={() => { setSection(s); setFocus(null); }}>{s}</button>)}</div>
    </div>
    <div className="tripSummary">
      <span aria-live="polite">{results.length} {results.length === 1 ? 'entry' : 'entries'} · {pinCount} mapped</span>
      {results.length > 0 && <a href="#destination-list">Jump to list ↓</a>}
    </div>
    {pinCount > 0 && <>
      <PlaceMap results={results} focus={focus} />
      <small>Pins are approximate. Towns and parks use area markers. Select a numbered circle to zoom in. Check opening times before traveling.</small>
    </>}
    {!results.length && <p>No matches. <button onClick={() => { setQuery(''); setSection('All'); setFocus(null); }}>Clear filters</button></p>}
    <div id="destination-list">
      {sections.map(s => {
        const items = results.filter(p => p.section === s || (p.section === 'Both' && s === (section === 'All' ? sections[0] : section)));
        if (!items.length) return null;
        return <section key={s}>
          <h2>{s} <span>{items.length}</span></h2>
          <ul>{items.map(p => <li key={p.name}>
            <div>
              <h3>{p.name}</h3>
              {p.area && <span className="tripArea">{p.area}</span>}
              {p.description && <p>{p.description}</p>}
            </div>
            {p.point ? <div className="tripActions">
              <button aria-label={'Show ' + p.name + ' on map'} onClick={() => setFocus({ place: p })}>Show on map</button>
              <a href={mapsLink(p)} target="_blank" rel="noreferrer">Google Maps ↗</a>
            </div> : <em>(location pin TBD)</em>}
          </li>)}</ul>
        </section>;
      })}
    </div>
    <small>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL). Additional street locations from the <a href="https://geocoding.geo.census.gov/">U.S. Census Geocoder</a>.</small>
  </main>;
}
