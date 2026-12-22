import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import BoardGroupSelectStep from '../components/Memberships/BoardGroupSelectStep';
import entryActions from '../entry-actions';
import selectors from '../selectors';

const empty = [];
const mapStateToProps = (state, { boardGroupId }) => {
  const { groups, isSavingGroups, groupsSaveError, demoMode } = selectors.selectCoreSettings(state);
  const initialGroupId = boardGroupId ? groups?.find((group) => group.boards.some((assignment) => assignment.id === boardGroupId))?.id : null;
  return { initialGroupId, groups: groups || empty, boardId: selectors.selectPath(state).boardId, saving: !!isSavingGroups || !!demoMode, error: !!groupsSaveError };
};
const mapDispatchToProps = (dispatch) => bindActionCreators({ onFetch: entryActions.fetchCoreSettings, onOperation: (groupOperation) => entryActions.updateCoreSettings({ groupOperation }) }, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(BoardGroupSelectStep);
