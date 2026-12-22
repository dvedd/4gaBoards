import React from 'react';
import PropTypes from 'prop-types';

import User from '../../User';
import { Button, Icon, IconType, IconSize } from '../../Utils';
import GroupBadge from '../GroupBadge';
import RoleBadge from '../RoleBadge';

import * as s from './UserItem.module.scss';

const UserItem = React.memo(({ name, email, username, avatarUrl, role, roleId, groupLabel, groupColor, isActive, onSelect }) => (
  <Button onClick={onSelect} className={s.menuItem}>
    <User name={name} avatarUrl={avatarUrl} />
    <div className={s.menuItemText} title={name}>
      <div className={s.name}>
        {name}
        {role && <RoleBadge role={role} roleId={roleId} className={s.role} />}
      </div>
      {groupLabel && (
        <div className={s.email}>
          <GroupBadge name={groupLabel} color={groupColor} />
        </div>
      )}
      {email && <div className={s.email}>{email}</div>}
      {username && <div className={s.username}>{username}</div>}
    </div>
    {isActive && <Icon type={IconType.Check} size={IconSize.Size14} />}
  </Button>
));

UserItem.propTypes = {
  name: PropTypes.string.isRequired,
  email: PropTypes.string,
  username: PropTypes.string,
  avatarUrl: PropTypes.string,
  role: PropTypes.string,
  roleId: PropTypes.string,
  groupLabel: PropTypes.string,
  groupColor: PropTypes.string,
  isActive: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
};

UserItem.defaultProps = {
  email: undefined,
  username: undefined,
  avatarUrl: undefined,
  role: undefined,
  roleId: undefined,
  groupLabel: undefined,
  groupColor: undefined,
};

export default UserItem;
