const { getRequestPublicUrl } = require('../../../utils/public-urls');

module.exports = {
  exits: {
    success: { responseType: 'view', viewTemplatePath: 'index' },
  },

  async fn() {
    const baseUrl = getRequestPublicUrl(this.req, sails.config.custom.publicUrls, sails.config.custom.baseUrl);
    return { BASE_URL: baseUrl };
  },
};
