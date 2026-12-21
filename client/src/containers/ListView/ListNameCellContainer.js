import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import ListNameCell from '../../components/Board/ListView/ListNameCell';
import entryActions from '../../entry-actions';
import selectors from '../../selectors';

const mapStateToProps = (state, { id }) => {
  const { projectId, boardId } = selectors.selectPath(state);
  const { listId } = selectors.selectCardById(state, id);
  const allProjectsToLists = selectors.selectProjectsToListsForCurrentUser(state);
  const isCurrentUserEditor = selectors.selectCanForCard(state, id, 'move');

  return {
    projectId,
    boardId,
    listId,
    allProjectsToLists,
    canEdit: isCurrentUserEditor,
  };
};

const mapDispatchToProps = (dispatch, { id }) =>
  bindActionCreators(
    {
      onMove: (listId) => entryActions.moveCard(id, listId),
    },
    dispatch,
  );

export default connect(mapStateToProps, mapDispatchToProps)(ListNameCell);
