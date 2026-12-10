export default {
  namespaced: true,
  state: {
    cacheComponents: {},
  },

  mutations: {
    SET_CACHE_COMPONENTS(state, payload) {
      state.cacheComponents = payload;
    },
  },
  actions: {
    set_cache_components({ commit }, payload) {
      commit('SET_CACHE_COMPONENTS', payload);
    },
  },
};
