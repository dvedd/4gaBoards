import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import MembersCell from '../../components/Board/ListView/MembersCell';
import entryActions from '../../entry-actions';
import selectors from '../../selectors';

const mapStateToProps = (state, { id }) => {
  const boardAndCardMemberships = selectors.selectBoardAndCardMembershipsByCardId(state, id);
  const boardMemberships = selectors.selectMembershipsForCurrentBoard(state);
  const isCurrentUserEditor = selectors.selectCanForCard(state, id);

  return {
    boardMemberships,
    boardAndCardMemberships,
    canEdit: isCurrentUserEditor,
  };
};

const mapDispatchToProps = (dispatch, { id }) =>
  bindActionCreators(
    {
      onUserAdd: (userId) => entryActions.addUserToCard(userId, id),
      onUserRemove: (userId) => entryActions.removeUserFromCard(userId, id),
      onUserEmailLookup: entryActions.lookupUserEmail,
    },
    dispatch,
  );

export default connect(mapStateToProps, mapDispatchToProps)(MembersCell);
