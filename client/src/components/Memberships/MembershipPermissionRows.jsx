import React from 'react';
import PropTypes from 'prop-types';

import { Button, ButtonVariant } from '../Utils';
import GroupBadge from './GroupBadge';
import RoleBadge from './RoleBadge';

import * as s from './MembershipActionsStep.module.scss';

function MembershipPermissionRows({ membership, canEdit, canEditGroup, onEditGroup, onEditRole }) {
  return (
    <div className={s.permissionRows}>
      <div className={s.permissionRow} role="group" aria-label="Группа участника">
        <div className={s.permissionValue}>
          <span className={s.rowLabel}>Группа</span>
          {membership.boardGroupId ? <GroupBadge name={membership.groupName || 'Группа'} color={membership.groupColor} /> : <span>Без группы</span>}
        </div>
        {membership.boardGroupId && canEditGroup && (
          <Button variant={ButtonVariant.NoBackground} className={s.rowControl} aria-label="Изменить права группы" title="Изменить права группы" onClick={onEditGroup}>
            Изменить
          </Button>
        )}
      </div>
      <div className={s.permissionRow} role="group" aria-label="Роль участника">
        <div className={s.permissionValue}>
          <span className={s.rowLabel}>Роль участника</span>
          <RoleBadge role={membership.role} roleId={membership.roleId} />
          {membership.boardGroupId && <small>{membership.isRoleOverridden ? 'Назначено лично' : 'Наследуется от группы'}</small>}
        </div>
        {canEdit && (
          <Button variant={ButtonVariant.NoBackground} className={s.rowControl} aria-label="Изменить роль участника" title="Изменить роль участника" onClick={onEditRole}>
            Изменить
          </Button>
        )}
      </div>
    </div>
  );
}
MembershipPermissionRows.propTypes = {
  membership: PropTypes.object.isRequired, // eslint-disable-line react/forbid-prop-types
  canEdit: PropTypes.bool.isRequired,
  canEditGroup: PropTypes.bool.isRequired,
  onEditGroup: PropTypes.func.isRequired,
  onEditRole: PropTypes.func.isRequired,
};

export default React.memo(MembershipPermissionRows);
