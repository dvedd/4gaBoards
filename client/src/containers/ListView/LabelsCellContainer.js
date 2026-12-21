import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import LabelsCell from '../../components/Board/ListView/LabelsCell';
import entryActions from '../../entry-actions';
import selectors from '../../selectors';

const mapStateToProps = (state, { id }) => {
  const boardLabels = selectors.selectLabelsForCurrentBoard(state);
  const isCurrentUserEditor = selectors.selectCanForCard(state, id);

  return {
    boardLabels,
    canEdit: isCurrentUserEditor,
  };
};

const mapDispatchToProps = (dispatch, { id }) =>
  bindActionCreators(
    {
      onLabelAdd: (labelId) => entryActions.addLabelToCard(labelId, id),
      onLabelRemove: (labelId) => entryActions.removeLabelFromCard(labelId, id),
      onLabelCreate: entryActions.createLabelInCurrentBoard,
      onLabelUpdate: entryActions.updateLabel,
      onLabelDelete: entryActions.deleteLabel,
    },
    dispatch,
  );

export default connect(mapStateToProps, mapDispatchToProps)(LabelsCell);
