import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
  mapContainer: {
    height: '85vh',
    width: '100%',
  },
  map: {
    height: '100%',
    width: '100%',
  },
  // Marker styles: Leaflet puts markers outside React, so these are global.
  '@global': {
    '.ta-marker-wrap': {
      background: 'none',
      border: 'none',
    },
    '.ta-marker-card': {
      transform: 'translate(-50%, -50%)',
      background: '#fff',
      borderRadius: 4,
      boxShadow: theme.shadows[3],
      padding: '6px 10px',
      maxWidth: 140,
      width: 'max-content',
      fontFamily: theme.typography.fontFamily,
      fontSize: 12,
      fontWeight: 500,
      lineHeight: 1.3,
      cursor: 'pointer',
      borderTop: `3px solid ${theme.palette.primary.main}`,
    },
    '.ta-marker-card:hover, .ta-marker-card.ta-selected': {
      background: theme.palette.primary.main,
      color: '#fff',
    },
    '.ta-marker-pin': {
      width: 18,
      height: 18,
      transform: 'translate(-50%, -100%) rotate(-45deg)',
      borderRadius: '50% 50% 50% 0',
      background: theme.palette.primary.main,
      border: '2px solid #fff',
      boxShadow: theme.shadows[2],
    },
    '.ta-marker-pin.ta-selected': {
      background: theme.palette.secondary.main,
    },
  },
}));
