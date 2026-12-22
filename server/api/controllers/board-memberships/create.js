const { assignmentValues } = require('../../../utils/board-roles');

const Errors = {
  BOARD_NOT_FOUND: { boardNotFound: 'Board not found' },
  USER_NOT_FOUND: { userNotFound: 'User not found' },
  USER_ALREADY_BOARD_MEMBER: { userAlreadyBoardMember: 'User already board member' },
};

module.exports = {
  inputs: {
    columnLimit: { type: 'number', defaultsTo: 3, allowNull: true, custom: (value) => value === null || (Number.isInteger(value) && value > 0 && value <= 2147483647) },
    roleId: { type: 'string', regex: /^[0-9]+$/, allowNull: true },
    boardId: {
      type: 'string',
      regex: /^[0-9]+$/,
      required: true,
    },
    userId: {
      type: 'string',
      regex: /^[0-9]+$/,
      required: true,
    },
    role: {
      type: 'string',
      isIn: Object.values(BoardMembership.Roles),
      defaultsTo: BoardMembership.Roles.VIEWER,
    },
    canComment: {
      type: 'boolean',
    },
  },

  exits: {
    notEnoughRights: { responseType: 'forbidden' },
    boardNotFound: { responseType: 'notFound' },
    userNotFound: { responseType: 'notFound' },
    userAlreadyBoardMember: { responseType: 'conflict' },
  },

  async fn(inputs) {
    const { currentUser } = this.req;

    const { board } = await sails.helpers.boards.getProjectPath(inputs.boardId).intercept('pathNotFound', () => Errors.BOARD_NOT_FOUND);

    const isProjectManager = await sails.helpers.users.isProjectManager(currentUser.id, board.projectId);

    if (!currentUser.isAdmin && !isProjectManager) {
      throw Errors.BOARD_NOT_FOUND; // Forbidden
    }

    const user = await sails.helpers.users.getOne(inputs.userId);

    if (!user) {
      throw Errors.USER_NOT_FOUND;
    }

    const values = _.pick(inputs, ['role', 'columnLimit', 'canComment']);

    const roleId = inputs.roleId || (await BoardRole.findOne({ builtinKey: inputs.role }))?.id;
    if (!roleId) throw { notEnoughRights: 'Not enough rights' };
    Object.assign(values, await assignmentValues(roleId));

    const boardMembership = await sails.helpers.boardMemberships.createOne
      .with({
        values: {
          ...values,
          board,
          user,
        },
        currentUser,
        request: this.req,
      })
      .intercept('userAlreadyBoardMember', () => Errors.USER_ALREADY_BOARD_MEMBER);

    return {
      item: boardMembership,
    };
  },
};
