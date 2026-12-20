import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
  selected: {
    outline: `3px solid ${theme.palette.primary.main}`,
  },
  capitalize: {
    textTransform: 'capitalize',
  },
  chip: {
    margin: '5px 5px 5px 0',
  },
  subtitle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '10px',
  },
  spacing: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
}));
