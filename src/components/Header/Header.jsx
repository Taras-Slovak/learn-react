import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  InputBase,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  ClickAwayListener,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import { searchLocation } from '../../api';
import useStyles from './style';

function Header({ onPlaceSelected }) {
  const classes = useStyles();
  const [text, setText] = useState('');
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState('');

  const runSearch = async () => {
    const query = text.trim();
    if (!query) return;
    setMessage('Searching…');
    setResults(null);
    try {
      const found = await searchLocation(query);
      setResults(found);
      setMessage(found.length ? '' : 'Nothing found');
    } catch (error) {
      setMessage('Search is not available now, try again later');
    }
  };

  const choose = (place) => {
    onPlaceSelected({ lat: place.lat, lng: place.lng });
    setText(place.label.split(',')[0]);
    setResults(null);
    setMessage('');
  };

  const close = () => {
    setResults(null);
    setMessage('');
  };

  return (
    <AppBar position="static">
      <Toolbar className={classes.toolbar}>
        <Typography variant="h5" className={classes.title}>
          Travel Advisor
        </Typography>
        <Box display="flex">
          <Typography variant="h6" className={classes.title}>
            Explore new places
          </Typography>
          <ClickAwayListener onClickAway={close}>
            <div className={classes.search}>
              <div className={classes.searchIcon}>
                <SearchIcon />
              </div>
              <InputBase
                placeholder="Search a city… (Enter)"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') runSearch();
                  if (e.key === 'Escape') close();
                }}
                classes={{ root: classes.inputRoot, input: classes.inputInput }}
                inputProps={{ 'aria-label': 'search a city' }}
              />
              {(results?.length > 0 || message) && (
                <Paper elevation={6} className={classes.results}>
                  {message && <Typography variant="body2" className={classes.message}>{message}</Typography>}
                  {results?.length > 0 && (
                    <List dense>
                      {results.map((place) => (
                        <ListItem button key={place.id} onClick={() => choose(place)}>
                          <ListItemText primary={place.label} />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Paper>
              )}
            </div>
          </ClickAwayListener>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
