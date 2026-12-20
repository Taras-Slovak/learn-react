import React, {
  useState,
  useEffect,
  createRef,
} from 'react';
import {
  Button,
  CircularProgress,
  Grid,
  Typography,
  InputLabel,
  MenuItem,
  FormControl,
  Select,
} from '@material-ui/core';
import useStyles from './style';
import PlaceDetails from '../PlaceDetails/PlaceDetails';

const TITLES = {
  restaurants: 'Food & Dining around you',
  hotels: 'Hotels around you',
  attractions: 'Attractions around you',
};

function List({ places, type, setType, childClicked, status, onRetry }) {
  const [elRefs, setElRefs] = useState([]);
  const classes = useStyles();

  useEffect(() => {
    setElRefs((refs) => Array(places.length).fill().map((_, i) => refs[i] || createRef()));
  }, [places]);

  const renderBody = () => {
    if (status === 'loading') {
      return (
        <div className={classes.loading}>
          <CircularProgress size="5rem" />
        </div>
      );
    }
    if (status === 'too-large') {
      return <Typography className={classes.note}>Zoom in on the map to see places.</Typography>;
    }
    if (status === 'error') {
      return (
        <div className={classes.note}>
          <Typography gutterBottom>Could not load places. The map data server may be busy.</Typography>
          <Button variant="outlined" color="primary" onClick={onRetry}>Try again</Button>
        </div>
      );
    }
    if (!places.length) {
      return <Typography className={classes.note}>No places found here. Move the map or pick another type.</Typography>;
    }
    return (
      <Grid container spacing={3} className={classes.list}>
        {places.map((place, i) => (
          <Grid ref={elRefs[i]} key={place.id} item xs={12}>
            <PlaceDetails selected={Number(childClicked) === i} refProp={elRefs[i]} place={place} />
          </Grid>
        ))}
      </Grid>
    );
  };

  return (
    <div className={classes.container}>
      <Typography variant="h4">{TITLES[type]}</Typography>
      <FormControl className={classes.formControl}>
        <InputLabel id="type">Type</InputLabel>
        <Select id="type" value={type} onChange={(e) => setType(e.target.value)}>
          <MenuItem value="restaurants">Restaurants</MenuItem>
          <MenuItem value="hotels">Hotels</MenuItem>
          <MenuItem value="attractions">Attractions</MenuItem>
        </Select>
      </FormControl>
      {renderBody()}
    </div>
  );
}

export default List;
