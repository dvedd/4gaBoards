import { connect } from 'react-redux';
import pick from 'lodash/pick';

import MembershipPermissionsSelectStep from '../components/MembershipPermissionsSelectStep';
import selectors from '../selectors';

const emptyRoles = [];
const mapStateToProps = (state, { membershipId, defaultData }) => {
  const membership = membershipId ? selectors.selectBoardMembershipById(state, membershipId) : null;
  return {
    roles: selectors.selectCoreSettings(state).boardRoles || emptyRoles,
    defaultData: membership ? { ...pick(membership, ['role', 'roleId', 'columnLimit', 'canComment']), isAdmin: !!selectors.selectUserById(state, membership.userId)?.isAdmin } : defaultData,
    ...(membership && { saving: !!membership.isSavingPermissions, error: !!membership.permissionsSaveError, closeOnSave: false, saveVersion: membership.permissionsSaveVersion || 0 }),
  };
};

export default connect(mapStateToProps)(MembershipPermissionsSelectStep);
