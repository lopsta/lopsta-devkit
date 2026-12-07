import React from 'react';
import {createRoot} from 'react-dom/client';
import {configureStore,createSlice} from '@reduxjs/toolkit';
import {Provider,useDispatch,useSelector} from 'react-redux';
import {HashRouter} from 'react-router-dom';
import {Container,Typography,Button,Stack,CssBaseline,Alert} from '@mui/material';
import {createRendererRequest,IPC_TYPES} from '@lopsta/electron-ipc';

const probe = createSlice({name:'probe',initialState:{text:'Bereit',count:0,error:null},reducers:{
  received:(state,action) => {state.text=action.payload;state.count+=1;state.error=null;},
  failed:(state,action) => {state.error=action.payload;},
}});
const store = configureStore({reducer:{probe:probe.reducer}});
/** Render the small qualification screen and update Redux through real IPC.
 * @returns {React.ReactElement} MUI screen; the button invokes the original IPC bridge.
 */
function App() {
  const state = useSelector(value => value.probe);
  const dispatch = useDispatch();
  async function check() {
    try {
      const response = await window.lopsta.ipc.invoke(createRendererRequest({route:'probe.echo',type:IPC_TYPES.QUERY,payload:{text:'IPC verbunden'}}));
      if (response.META.STATUS !== 'SUCCESS') throw new Error(response.PAYLOAD.ERROR.CODE);
      dispatch(probe.actions.received(response.PAYLOAD.text));
    } catch (error) {dispatch(probe.actions.failed(error.message));}
  }
  return <Container maxWidth="sm"><CssBaseline/><Stack spacing={3} sx={{py:8}}>
    <Typography variant="h4">Electron-Qualifizierung</Typography>
    <Typography>Forge · React · Redux Toolkit · MUI · originales Lopsta IPC</Typography>
    <Alert severity={state.error?'error':'info'} data-testid="status">{state.error || state.text}</Alert>
    <Typography data-testid="count">Antworten: {state.count}</Typography>
    <Button variant="contained" onClick={check}>IPC prüfen</Button>
    <Typography variant="caption">Kandidat – keine Produktfreigabe</Typography>
  </Stack></Container>;
}
createRoot(document.getElementById('root')).render(<Provider store={store}><HashRouter><App/></HashRouter></Provider>);
