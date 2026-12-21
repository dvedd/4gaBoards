const { isValidColor } = require('../../../utils/colorValidator');

const Errors = {
  NOT_ENOUGH_RIGHTS: { notEnoughRights: 'Not enough rights' },
  LABEL_NOT_FOUND: { labelNotFound: 'Label not found' },
  INVALID_NAME: { invalidName: 'Invalid name' },
};

module.exports = {
  inputs: {
    id: {
      type: 'string',
      regex: /^[0-9]+$/,
      required: true,
    },
    name: {
      type: 'string',
      isNotEmptyString: true,
      allowNull: true,
    },
    color: {
      type: 'string',
      custom: isValidColor,
    },
  },

  exits: {
    notEnoughRights: { responseType: 'forbidden' },
    labelNotFound: { responseType: 'notFound' },
    invalidName: { responseType: 'forbidden' },
  },

  async fn(inputs) {
    const { currentUser } = this.req;

    let { label } = await sails.helpers.labels.getProjectPath(inputs.id).intercept('pathNotFound', () => Errors.LABEL_NOT_FOUND);

    const boardMembership = await BoardMembership.findOne({
      boardId: label.boardId,
      userId: currentUser.id,
    });

    if (!boardMembership) {
      throw Errors.LABEL_NOT_FOUND; // Forbidden
    }

    const links = await CardLabel.find({ labelId: label.id });
    const linkedCards = await Card.find({ id: links.map((link) => link.cardId) });
    const allowed = await Promise.all(linkedCards.map((card) => sails.helpers.boardMemberships.can.with({ membership: boardMembership, permission: 'edit', listId: card.listId })));
    if (allowed.includes(false)) throw Errors.NOT_ENOUGH_RIGHTS;

    if (!(await sails.helpers.boardMemberships.can.with({ membership: boardMembership, permission: 'edit' }))) {
      throw Errors.NOT_ENOUGH_RIGHTS;
    }

    const values = _.pick(inputs, ['name', 'color']);

    label = await sails.helpers.labels.updateOne
      .with({
        values,
        record: label,
        currentUser,
        request: this.req,
      })
      .intercept('invalidName', () => Errors.INVALID_NAME);

    return {
      item: label,
    };
  },
};
