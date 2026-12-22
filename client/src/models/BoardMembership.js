import { attr, fk } from 'redux-orm';

import ActionTypes from '../constants/ActionTypes';
import BaseModel from './BaseModel';

export default class extends BaseModel {
  static modelName = 'BoardMembership';

  static fields = {
    id: attr(),
    boardGroupId: attr(),
    groupName: attr(),
    groupColor: attr(),
    isRoleOverridden: attr(),
    role: attr(),
    roleId: attr(),
    rolePermissions: attr(),
    columnLimit: attr(),
    permissionsSaveVersion: attr({ getDefault: () => 0 }),
    isSavingPermissions: attr({ getDefault: () => false }),
    permissionsSaveError: attr({ getDefault: () => false }),
    canComment: attr(),
    isSubscribed: attr(),
    hideCompletedLists: attr(),
    boardId: fk({
      to: 'Board',
      as: 'board',
      relatedName: 'memberships',
    }),
    userId: fk({
      to: 'User',
      as: 'user',
      relatedName: 'boardMemberships',
    }),
    createdAt: attr(),
    createdById: fk({
      to: 'User',
      as: 'createdBy',
      relatedName: 'createdBoardMemberships',
    }),
    updatedAt: attr(),
    updatedById: fk({
      to: 'User',
      as: 'updatedBy',
      relatedName: 'updatedBoardMemberships',
    }),
  };

  static reducer({ type, payload }, BoardMembership) {
    switch (type) {
      case ActionTypes.LOCATION_CHANGE_HANDLE:
      case ActionTypes.PROJECT_MANAGER_CREATE_HANDLE:
        if (payload.boardMemberships) {
          payload.boardMemberships.forEach((boardMembership) => {
            BoardMembership.upsert(boardMembership);
          });
        }

        break;
      case ActionTypes.SOCKET_RECONNECT_HANDLE:
        BoardMembership.all().delete();

        payload.boardMemberships.forEach((boardMembership) => {
          BoardMembership.upsert(boardMembership);
        });

        break;
      case ActionTypes.CORE_INITIALIZE:
      case ActionTypes.PROJECT_CREATE_HANDLE:
      case ActionTypes.BOARD_CREATE__SUCCESS:
      case ActionTypes.PROJECT_MANAGER_CREATE__SUCCESS:
      case ActionTypes.BOARD_FETCH__SUCCESS:
      case ActionTypes.PROJECT_IMPORT_GETTING_STARTED__SUCCESS:
        payload.boardMemberships.forEach((boardMembership) => {
          BoardMembership.upsert(boardMembership);
        });

        break;
      case ActionTypes.BOARD_MEMBERSHIP_CREATE:
        BoardMembership.upsert(payload.boardMembership);

        break;
      case ActionTypes.BOARD_MEMBERSHIP_CREATE__SUCCESS:
        BoardMembership.withId(payload.localId).delete();
        BoardMembership.upsert(payload.boardMembership);

        break;
      case ActionTypes.BOARD_MEMBERSHIP_CREATE_HANDLE:
        BoardMembership.upsert(payload.boardMembership);

        if (payload.boardMemberships) {
          payload.boardMemberships.forEach((boardMembership) => {
            BoardMembership.upsert(boardMembership);
          });
        }

        break;
      case ActionTypes.BOARD_MEMBERSHIP_UPDATE:
        BoardMembership.withId(payload.id).update({ ...payload.data, isSavingPermissions: true, permissionsSaveError: false });

        break;
      case ActionTypes.BOARD_MEMBERSHIP_UPDATE__SUCCESS: {
        const version = (BoardMembership.withId(payload.boardMembership.id)?.permissionsSaveVersion || 0) + 1;
        BoardMembership.upsert({ ...payload.boardMembership, isSavingPermissions: false, permissionsSaveError: false, permissionsSaveVersion: version });

        break;
      }
      case ActionTypes.BOARD_MEMBERSHIP_UPDATE__FAILURE: {
        const version = (BoardMembership.withId(payload.id)?.permissionsSaveVersion || 0) + 1;
        const status = { isSavingPermissions: false, permissionsSaveError: true, permissionsSaveVersion: version };
        if (payload.boardMembership) BoardMembership.upsert({ ...payload.boardMembership, ...status });
        else BoardMembership.withId(payload.id)?.update(status);

        break;
      }
      case ActionTypes.BOARD_MEMBERSHIP_UPDATE_HANDLE:
        BoardMembership.upsert(payload.boardMembership);

        break;
      case ActionTypes.BOARD_MEMBERSHIP_DELETE:
        BoardMembership.withId(payload.id).deleteWithRelated();

        break;
      case ActionTypes.BOARD_MEMBERSHIP_DELETE__SUCCESS:
      case ActionTypes.BOARD_MEMBERSHIP_DELETE_HANDLE: {
        const boardMembershipModel = BoardMembership.withId(payload.boardMembership.id);

        if (boardMembershipModel) {
          boardMembershipModel.deleteWithRelated();
        }

        break;
      }
      case ActionTypes.BOARD_MEMBERSHIP_DELETE__FAILURE:
        BoardMembership.upsert(payload.boardMembership);

        break;
      default:
    }
  }

  deleteRelated() {
    try {
      this.board.filterUsers.remove(this.userId);
    } catch {} // eslint-disable-line no-empty
  }

  deleteWithRelated() {
    this.deleteRelated();
    this.delete();
  }
}
