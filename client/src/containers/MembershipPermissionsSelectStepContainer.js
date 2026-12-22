import { connect } from 'react-redux';

import MembershipPermissionsSelectStep from '../components/MembershipPermissionsSelectStep';
import selectors from '../selectors';

const emptyRoles = [];
const mapStateToProps = (state) => ({ roles: selectors.selectCoreSettings(state).boardRoles || emptyRoles });

export default connect(mapStateToProps)(MembershipPermissionsSelectStep);
