import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useMediaQuery } from '@material-ui/core';
import 'leaflet/dist/leaflet.css';

import useStyles from './style';

const DEFAULT_ZOOM = 14;

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const toBounds = (map) => {
  const b = map.getBounds();
  return {
    ne: { lat: b.getNorth(), lng: b.getEast() },
    sw: { lat: b.getSouth(), lng: b.getWest() },
  };
};

// Wide screens show a small card with the name, phones show a plain pin.
const makeIcon = (place, wide, selected) => L.divIcon({
  className: 'ta-marker-wrap',
  html: wide
    ? `<div class="ta-marker-card${selected ? ' ta-selected' : ''}">${escapeHtml(place.name)}</div>`
    : `<div class="ta-marker-pin${selected ? ' ta-selected' : ''}"></div>`,
  iconSize: null,
});

// Sends the visible area up after every move and once when the map is ready.
function BoundsWatcher({ setBounds }) {
  const map = useMapEvents({
    moveend: () => setBounds(toBounds(map)),
  });

  useEffect(() => {
    setBounds(toBounds(map));
  }, [map]);

  return null;
}

// Moves the map when a search result or the user's location comes in.
function FlyTo({ target }) {
  const map = useMap();

  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], DEFAULT_ZOOM, { duration: 1.2 });
  }, [target, map]);

  return null;
}

function Map({ initialCenter, flyTarget, places, setBounds, setChildClicked, childClicked }) {
  const wide = useMediaQuery('(min-width:600px)');
  const classes = useStyles();

  return (
    <div className={classes.mapContainer}>
      <MapContainer center={[initialCenter.lat, initialCenter.lng]} zoom={DEFAULT_ZOOM} className={classes.map}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <BoundsWatcher setBounds={setBounds} />
        <FlyTo target={flyTarget} />
        {places.map((place, i) => (
          <Marker
            key={place.id}
            position={[place.latitude, place.longitude]}
            icon={makeIcon(place, wide, Number(childClicked) === i)}
            zIndexOffset={Number(childClicked) === i ? 1000 : 0}
            eventHandlers={{ click: () => setChildClicked(i) }}
          />
        ))}
      </MapContainer>
    </div>
  );
}

export default Map;
