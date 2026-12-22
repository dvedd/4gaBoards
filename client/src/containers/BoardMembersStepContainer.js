import { connect } from 'react-redux';
import { createSelector } from 'redux-orm';

import { AddStep } from '../components/Memberships/AddPopup/AddPopup';
import entryActions from '../entry-actions';
import orm from '../orm';
import selectors from '../selectors';
import MembershipPermissionsSelectStep from './MembershipPermissionsSelectStepContainer';

const selectMemberships = createSelector(
  orm,
  (_, id) => id,
  (state) => selectors.selectCurrentUserId(state),
  ({ Board }, id, userId) =>
    Board.withId(id)
      ?.getOrderedMembershipsQuerySet()
      .toModelArray()
      .map((member) => ({ ...member.ref, user: { ...member.user.ref, isCurrent: member.userId === userId } })) || [],
);

const mapStateToProps = (state, { boardId }) => {
  const memberships = selectMemberships(state, boardId);
  return {
    memberships,
    users: selectors.selectUsers(state),
    currentUserIds: memberships.map((member) => member.userId),
    title: 'common.addMember',
    canEdit: true,
    canEditPermissions: true,
    canLeaveIfLast: true,
    permissionsSelectStep: MembershipPermissionsSelectStep,
  };
};

const mapDispatchToProps = (dispatch, { boardId }) => ({
  onCreate: (data) => dispatch(entryActions.createBoardMembership(boardId, data)),
  onUpdate: (id, data) => dispatch(entryActions.updateBoardMembership(id, data)),
  onDelete: (id) => dispatch(entryActions.deleteBoardMembership(id)),
  onUserEmailLookup: (email) => dispatch(entryActions.lookupUserEmail(email)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AddStep);
