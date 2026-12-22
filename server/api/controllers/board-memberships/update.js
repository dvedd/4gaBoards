const { assignmentValues } = require('../../../utils/board-roles');
const groups = require('../../../utils/groups');

const Errors = {
  BOARD_MEMBERSHIP_NOT_FOUND: { boardMembershipNotFound: 'Board membership not found' },
  NOT_ENOUGH_RIGHTS: { notEnoughRights: 'Not enough rights' },
};

module.exports = {
  inputs: {
    inheritGroupRole: { type: 'boolean' },
    columnLimit: { type: 'number', allowNull: true, custom: (value) => value === null || (Number.isInteger(value) && value > 0 && value <= 2147483647) },
    roleId: { type: 'string', regex: /^[0-9]+$/, allowNull: true },
    id: {
      type: 'string',
      regex: /^[0-9]+$/,
      required: true,
    },
    role: {
      type: 'string',
      isIn: Object.values(BoardMembership.Roles),
    },
    canComment: {
      type: 'boolean',
    },
    isSubscribed: {
      type: 'boolean',
    },
    hideCompletedLists: {
      type: 'boolean',
    },
  },

  exits: {
    boardMembershipNotFound: { responseType: 'notFound' },
    notEnoughRights: { responseType: 'forbidden' },
  },

  async fn(inputs) {
    const { currentUser } = this.req;

    const path = await sails.helpers.boardMemberships.getProjectPath(inputs.id).intercept('pathNotFound', () => Errors.BOARD_MEMBERSHIP_NOT_FOUND);

    let { boardMembership } = path;
    const { project } = path;

    const isProjectManager = await sails.helpers.users.isProjectManager(currentUser.id, project.id);

    if (!isProjectManager && !currentUser.isAdmin) {
      const isSelf = boardMembership.userId === currentUser.id;
      const onlySelfPrefs = Object.keys(inputs).every((key) => ['id', 'isSubscribed', 'hideCompletedLists'].includes(key));

      if (!isSelf || !onlySelfPrefs) {
        throw Errors.NOT_ENOUGH_RIGHTS;
      }
    }

    const values = _.pick(inputs, ['role', 'columnLimit', 'canComment', 'isSubscribed', 'hideCompletedLists']);

    if (inputs.roleId !== undefined || inputs.role !== undefined) Object.assign(values, await assignmentValues(inputs.roleId));

    boardMembership = await groups.updateIndividual(boardMembership.id, values, inputs.inheritGroupRole, currentUser).catch((error) => {
      if (error.insufficientPermissions) throw Errors.NOT_ENOUGH_RIGHTS;
      throw error;
    });

    return {
      item: boardMembership,
    };
  },
};
