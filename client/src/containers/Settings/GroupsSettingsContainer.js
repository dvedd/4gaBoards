import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import GroupsSettings from '../../components/Settings/GroupsSettings/GroupsSettings';
import entryActions from '../../entry-actions';
import selectors from '../../selectors';

const empty = [];
const mapStateToProps = (state) => {
  const { groups, isSavingGroups, groupsSaveError, demoMode } = selectors.selectCoreSettings(state);
  return { groups: groups || empty, users: selectors.selectUsers(state), saving: !!isSavingGroups || !!demoMode, error: !!groupsSaveError };
};

const mapDispatchToProps = (dispatch) => bindActionCreators({ onFetch: entryActions.fetchCoreSettings, onOperation: (groupOperation) => entryActions.updateCoreSettings({ groupOperation }) }, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(GroupsSettings);
