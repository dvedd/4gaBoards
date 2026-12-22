import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import pick from 'lodash/pick';
import PropTypes from 'prop-types';

import BoardGroupSelectStep from '../../containers/BoardGroupSelectStepContainer';
import MembershipAccessSummary from '../../containers/MembershipAccessSummaryContainer';
import { useSteps } from '../../hooks';
import selectors from '../../selectors';
import DeleteStep from '../DeleteStep';
import User from '../User';
import { Button, ButtonVariant, Icon, IconType, IconSize } from '../Utils';
import MembershipPermissionRows from './MembershipPermissionRows';
import RoleBadge from './RoleBadge';

import * as s from './MembershipActionsStep.module.scss';

const StepTypes = {
  EDIT_PERMISSIONS: 'EDIT_PERMISSIONS',
  GROUP_PERMISSIONS: 'GROUP_PERMISSIONS',
  DELETE: 'DELETE',
};

const MembershipActionsStep = React.memo(
  ({
    membership,
    permissionsSelectStep,
    leaveButtonContent,
    leaveConfirmationTitle,
    leaveConfirmationContent,
    leaveConfirmationButtonContent,
    deleteButtonContent,
    deleteConfirmationTitle,
    deleteConfirmationContent,
    deleteConfirmationButtonContent,
    canEdit,
    canEditGroup,
    canDelete,
    canLeave,
    onUpdate,
    onDelete,
    onBack,
    onClose,
  }) => {
    const [t] = useTranslation();
    const [step, openStep, handleBack] = useSteps();

    const handleEditPermissionsClick = useCallback(() => {
      openStep(StepTypes.EDIT_PERMISSIONS);
    }, [openStep]);

    const handleDeleteClick = useCallback(() => {
      openStep(StepTypes.DELETE);
    }, [openStep]);

    const handleRoleSelect = useCallback(
      (data) => {
        if (onUpdate) {
          onUpdate(data);
        }
      },
      [onUpdate],
    );

    const handleDelete = useCallback(
      (id) => {
        onDelete(id);
        onClose();
      },
      [onClose, onDelete],
    );

    if (step) {
      switch (step.type) {
        case StepTypes.GROUP_PERMISSIONS:
          return <BoardGroupSelectStep boardGroupId={membership.boardGroupId} onBack={handleBack} onClose={onClose} />;
        case StepTypes.EDIT_PERMISSIONS: {
          const PermissionsSelectStep = permissionsSelectStep;

          return (
            <PermissionsSelectStep
              membershipId={membership.id}
              defaultData={pick(membership, ['role', 'roleId', 'columnLimit', 'canComment'])}
              hideColumnLimit={!!membership.boardGroupId}
              title="common.editPermissions"
              buttonContent="common.save"
              onSelect={handleRoleSelect}
              onBack={handleBack}
              onClose={onClose}
            />
          );
        }
        case StepTypes.DELETE:
          return (
            <DeleteStep
              title={t(membership.user.isCurrent ? leaveConfirmationTitle : deleteConfirmationTitle, { context: 'title' })}
              content={t(membership.user.isCurrent ? leaveConfirmationContent : deleteConfirmationContent)}
              buttonContent={t(membership.user.isCurrent ? leaveConfirmationButtonContent : deleteConfirmationButtonContent)}
              onConfirm={handleDelete}
              onBack={handleBack}
            />
          );
        default:
      }
    }

    return (
      <div className={s.wrapper}>
        {onBack && (
          <Button variant={ButtonVariant.Icon} title={t('common.back')} onClick={onBack} className={s.backButton}>
            <Icon type={IconType.AngleLeft} size={IconSize.Size14} />
          </Button>
        )}
        <span className={s.user}>
          <User name={membership.user.name} avatarUrl={membership.user.avatarUrl} size="large" />
        </span>
        <span className={s.content}>
          <div className={s.name} title={membership.user.name}>
            {membership.user.name}
            <RoleBadge role={membership.role} roleId={membership.roleId} className={s.role} />
          </div>
          <div className={s.details}>
            {membership.user.username && (
              <span className={s.detailsData} title={membership.user.username}>
                {membership.user.username}
              </span>
            )}
            {membership.user.email && (
              <span className={s.detailsData} title={membership.user.email}>
                {membership.user.email}
              </span>
            )}
          </div>
        </span>
        {permissionsSelectStep && (
          <MembershipPermissionRows membership={membership} canEdit={canEdit} canEditGroup={canEditGroup} onEditGroup={() => openStep(StepTypes.GROUP_PERMISSIONS)} onEditRole={handleEditPermissionsClick} />
        )}
        {permissionsSelectStep && <MembershipAccessSummary membership={membership} />}
        {membership.boardGroupId && membership.isRoleOverridden && canEdit && (
          <Button
            variant={ButtonVariant.Popup}
            content="Наследовать права группы"
            onClick={() => {
              onUpdate({ inheritGroupRole: true });
              onClose();
            }}
          />
        )}
        {membership.user.isCurrent
          ? canLeave && <Button variant={ButtonVariant.Popup} content={t(leaveButtonContent)} onClick={handleDeleteClick} />
          : canEdit && canDelete && <Button variant={ButtonVariant.Popup} content={t(deleteButtonContent)} onClick={handleDeleteClick} />}
      </div>
    );
  },
);

MembershipActionsStep.propTypes = {
  membership: PropTypes.object.isRequired, // eslint-disable-line react/forbid-prop-types
  permissionsSelectStep: PropTypes.elementType,
  leaveButtonContent: PropTypes.string,
  leaveConfirmationTitle: PropTypes.string,
  leaveConfirmationContent: PropTypes.string,
  leaveConfirmationButtonContent: PropTypes.string,
  deleteButtonContent: PropTypes.string,
  deleteConfirmationTitle: PropTypes.string,
  deleteConfirmationContent: PropTypes.string,
  deleteConfirmationButtonContent: PropTypes.string,
  canEdit: PropTypes.bool.isRequired,
  canEditGroup: PropTypes.bool,
  canDelete: PropTypes.bool,
  canLeave: PropTypes.bool.isRequired,
  onUpdate: PropTypes.func,
  onDelete: PropTypes.func.isRequired,
  onBack: PropTypes.func,
  onClose: PropTypes.func.isRequired,
};

MembershipActionsStep.defaultProps = {
  canEditGroup: false,
  canDelete: true,
  permissionsSelectStep: undefined,
  leaveButtonContent: 'common.leaveBoard',
  leaveConfirmationTitle: 'common.leaveBoard',
  leaveConfirmationContent: 'common.areYouSureYouWantToLeaveBoard',
  leaveConfirmationButtonContent: 'common.leaveBoard',
  deleteButtonContent: 'common.removeFromBoard',
  deleteConfirmationTitle: 'common.removeMember',
  deleteConfirmationContent: 'common.areYouSureYouWantToRemoveThisMemberFromBoard',
  deleteConfirmationButtonContent: 'common.removeMember',
  onUpdate: undefined,
  onBack: undefined,
};

const mapStateToProps = (state, { membership, permissionsSelectStep }) => {
  const current = permissionsSelectStep ? selectors.selectBoardMembershipById(state, membership.id) : null;
  return {
    membership: current ? { ...membership, ...current } : membership,
    canEditGroup: !!selectors.selectCurrentUser(state)?.isAdmin,
  };
};

export default connect(mapStateToProps)(MembershipActionsStep);
