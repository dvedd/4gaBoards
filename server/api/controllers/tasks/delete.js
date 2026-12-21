const Errors = {
  NOT_ENOUGH_RIGHTS: { notEnoughRights: 'Not enough rights' },
  TASK_NOT_FOUND: { taskNotFound: 'Task not found' },
};

module.exports = {
  inputs: {
    id: {
      type: 'string',
      regex: /^[0-9]+$/,
      required: true,
    },
  },

  exits: {
    notEnoughRights: { responseType: 'forbidden' },
    taskNotFound: { responseType: 'notFound' },
  },

  async fn(inputs) {
    const { currentUser } = this.req;

    const path = await sails.helpers.tasks.getProjectPath(inputs.id).intercept('pathNotFound', () => Errors.TASK_NOT_FOUND);

    let { task } = path;
    const { board, card } = path;

    const boardMembership = await BoardMembership.findOne({
      boardId: board.id,
      userId: currentUser.id,
    });

    if (!boardMembership) {
      throw Errors.TASK_NOT_FOUND; // Forbidden
    }

    if (!(await sails.helpers.boardMemberships.can.with({ membership: boardMembership, permission: 'edit', listId: card.listId }))) {
      throw Errors.NOT_ENOUGH_RIGHTS;
    }

    task = await sails.helpers.tasks.deleteOne.with({
      board,
      record: task,
      currentUser,
      request: this.req,
    });

    if (!task) {
      throw Errors.TASK_NOT_FOUND;
    }

    return {
      item: task,
    };
  },
};
