import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CssBaseline, Grid } from '@material-ui/core';
import { getPlacesData } from './api';
import Header from './components/Header/Header';
import List from './components/List/List';
import Map from './components/Map/Map';

// Used when the browser does not give us the user's location.
const FALLBACK_CENTER = { lat: 50.4501, lng: 30.5234 }; // Kyiv

// Do not ask Overpass for a very large area (the user zoomed far out).
const MAX_SPAN_DEG = 0.3;

function App() {
  const [type, setType] = useState('restaurants');

  const [flyTarget, setFlyTarget] = useState(null);
  const [bounds, setBounds] = useState(null);

  const [places, setPlaces] = useState([]);
  const [childClicked, setChildClicked] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error | too-large
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => setFlyTarget({ lat: latitude, lng: longitude }),
      () => {}, // Denied or failed: the map stays on the fallback city.
      { timeout: 8000, maximumAge: 600000 },
    );
  }, []);

  // A new type: remove the old pins at once, do not wait for the new list.
  useEffect(() => {
    setPlaces([]);
    setChildClicked(null);
  }, [type]);

  useEffect(() => {
    if (!bounds) return undefined;

    const latSpan = bounds.ne.lat - bounds.sw.lat;
    const lngSpan = bounds.ne.lng - bounds.sw.lng;
    if (latSpan > MAX_SPAN_DEG || lngSpan > MAX_SPAN_DEG * 1.5) {
      setPlaces([]);
      setStatus('too-large');
      return undefined;
    }

    const controller = new AbortController();
    setStatus('loading');

    // Wait until the map stops moving, so we send one request, not many.
    const timer = setTimeout(() => {
      getPlacesData(type, bounds.sw, bounds.ne, controller.signal)
        .then((data) => {
          setPlaces(data);
          setChildClicked(null);
          setStatus('ready');
        })
        .catch((error) => {
          if (axios.isCancel(error)) return;
          setPlaces([]);
          setStatus('error');
        });
    }, 800);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [bounds, type, reloadKey]);

  return (
    <>
      <CssBaseline />
      <Header onPlaceSelected={setFlyTarget} />
      <Grid container spacing={3} style={{ width: '100%' }}>
        <Grid item xs={12} md={4}>
          <List
            status={status}
            onRetry={() => setReloadKey((k) => k + 1)}
            childClicked={childClicked}
            places={places}
            type={type}
            setType={setType}
          />
        </Grid>
        <Grid item xs={12} md={8} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Map
            initialCenter={FALLBACK_CENTER}
            flyTarget={flyTarget}
            setBounds={setBounds}
            setChildClicked={setChildClicked}
            childClicked={childClicked}
            places={places}
          />
        </Grid>
      </Grid>
    </>
  );
}

export default App;
