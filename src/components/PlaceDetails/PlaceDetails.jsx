import React, { useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardMedia,
  CardActions,
  CardContent,
  Chip,
} from '@material-ui/core';
import LocationOnIcon from '@material-ui/icons/LocationOn';
import PhoneIcon from '@material-ui/icons/Phone';
import ScheduleIcon from '@material-ui/icons/Schedule';

import useStyles from './style';

const PLACEHOLDER = `${process.env.PUBLIC_URL}/placeholder.svg`;

const withScheme = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

function PlaceDetails({ place, selected, refProp }) {
  const classes = useStyles();

  useEffect(() => {
    if (selected) refProp?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selected]);

  return (
    <Card elevation={6} className={selected ? classes.selected : undefined}>
      <CardMedia style={{ height: 200 }} image={PLACEHOLDER} title={place.name} />
      <CardContent>
        <Typography gutterBottom variant="h5">{place.name}</Typography>
        {place.kind && (
          <Box display="flex" justifyContent="space-between" my={1}>
            <Typography component="legend">Type</Typography>
            <Typography variant="subtitle1" className={classes.capitalize}>{place.kind}</Typography>
          </Box>
        )}
        {place.cuisine.map((name) => (
          <Chip key={name} size="small" label={name} className={classes.chip} />
        ))}
        {place.address && (
          <Typography gutterBottom variant="body2" color="textSecondary" className={classes.subtitle}>
            <LocationOnIcon />{place.address}
          </Typography>
        )}
        {place.phone && (
          <Typography gutterBottom variant="body2" color="textSecondary" className={classes.spacing}>
            <PhoneIcon /> {place.phone}
          </Typography>
        )}
        {place.openingHours && (
          <Typography variant="body2" color="textSecondary" className={classes.spacing}>
            <ScheduleIcon /> {place.openingHours}
          </Typography>
        )}
      </CardContent>
      <CardActions>
        <Button size="small" color="primary" href={place.osmUrl} target="_blank" rel="noopener noreferrer">
          OpenStreetMap
        </Button>
        {place.website && (
          <Button size="small" color="primary" href={withScheme(place.website)} target="_blank" rel="noopener noreferrer">
            Website
          </Button>
        )}
      </CardActions>
    </Card>
  );
}

export default PlaceDetails;
