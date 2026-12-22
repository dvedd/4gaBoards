import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import RolesSettings from '../../components/Settings/RolesSettings/RolesSettings';
import entryActions from '../../entry-actions';
import selectors from '../../selectors';

const emptyRoles = [];
const mapStateToProps = (state) => {
  const { boardRoles, isSavingRoles, rolesSaveError, demoMode } = selectors.selectCoreSettings(state);

  return { roles: boardRoles || emptyRoles, saving: !!isSavingRoles, error: !!rolesSaveError, disabled: !!demoMode };
};

const mapDispatchToProps = (dispatch) => bindActionCreators({ onFetch: entryActions.fetchCoreSettings, onSave: (boardRoles) => entryActions.updateCoreSettings({ boardRoles }) }, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(RolesSettings);
