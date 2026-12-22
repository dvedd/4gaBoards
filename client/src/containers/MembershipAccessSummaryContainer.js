import { connect } from 'react-redux';

import MembershipAccessSummary from '../components/MembershipPermissionsSelectStep/MembershipAccessSummary';
import selectors from '../selectors';

const emptyRoles = [];
const mapStateToProps = (state, { membership }) => {
  const data = selectors.selectBoardMembershipById(state, membership.id) || membership;
  return {
    showRole: false,
    personal: true,
    roles: selectors.selectCoreSettings(state).boardRoles || emptyRoles,
    data: { ...data, isAdmin: !!selectors.selectUserById(state, data.userId || membership.user?.id)?.isAdmin },
  };
};

export default connect(mapStateToProps)(MembershipAccessSummary);
