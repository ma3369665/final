import { create } from 'zustand';
import useCommunityStore from './useCommunityStore';
import apiClient from '../api/client.js';

export const useGrowthHubStore = create((set, get) => ({
  activeMode: 'workspace', // 'workspace' (Receiving) or 'advisor' (Managing)
  setMode: (mode) => set({ activeMode: mode }),
  currentUser: { id: 'u1', name: 'Current User' },

  // --- DATA ---
  spaces: [],
  assignments: [],
  members: [],
  // Mocks removed. Using backend methods defined below.
  fetchSpaces: async () => {
    try {
      const res = await apiClient.get('/spaces');
      set({ spaces: res.data });
      // Flatten assignments and members from the nested space data into the store for legacy compatibility
      const allAssignments = [];
      const allMembers = [];
      res.data.forEach(space => {
        if (space.assignments) allAssignments.push(...space.assignments);
        if (space.members) allMembers.push(...space.members);
      });
      set({ assignments: allAssignments, members: allMembers });
    } catch (e) { console.error('Failed to fetch spaces', e); }
  },

  addSpace: async (spaceData) => {
    try {
      const res = await apiClient.post('/spaces', spaceData);
      set(state => ({ spaces: [res.data, ...state.spaces] }));
    } catch (e) { console.error('Failed to add space', e); }
  },

  addAssignment: async (assignmentData) => {
    try {
      const res = await apiClient.post(`/spaces/${assignmentData.spaceId}/assignments`, assignmentData);
      // Backend returns the updated space. Fetch all spaces to refresh.
      get().fetchSpaces();
    } catch (e) { console.error('Failed to add assignment', e); }
  },

  submitAssignment: async (assignmentId, memberId, answer) => {
    try {
      await apiClient.post(`/spaces/assignments/${assignmentId}/submit`, { memberId, answer });
      get().fetchSpaces();
      useCommunityStore.getState().addNotification('Assignment submitted successfully!', 'success');
    } catch (e) { console.error('Failed to submit assignment', e); }
  },

  gradeSubmission: async (assignmentId, memberId, status, feedback) => {
    try {
      await apiClient.put(`/spaces/assignments/${assignmentId}/submissions/${memberId}`, { status, feedback });
      get().fetchSpaces();
      useCommunityStore.getState().addNotification('Submission graded!', 'success');
    } catch (e) { console.error('Failed to grade submission', e); }
  },

  updateAssignmentStatus: async (assignmentId, status) => {
    try {
      await apiClient.put(`/spaces/assignments/${assignmentId}/status`, { status });
      get().fetchSpaces();
    } catch (e) { console.error('Failed to update assignment status', e); }
  },

  inviteMember: async (spaceId, userId, role = 'student') => {
    try {
      await apiClient.post(`/spaces/${spaceId}/members`, { userId, role });
      get().fetchSpaces();
    } catch (e) { console.error('Failed to invite member', e); }
  },

  updateMemberPermissions: async (spaceId, memberId, permissions) => {
    try {
      await apiClient.put(`/spaces/${spaceId}/members/${memberId}/permissions`, permissions);
      get().fetchSpaces();
    } catch (e) { console.error('Failed to update permissions', e); }
  },

  removeMember: async (spaceId, memberId) => {
    try {
      await apiClient.delete(`/spaces/${spaceId}/members/${memberId}`);
      get().fetchSpaces();
    } catch (e) { console.error('Failed to remove member', e); }
  },

  giveMemberXp: async (spaceId, memberId, xpAmount) => {
    try {
      await apiClient.post(`/spaces/${spaceId}/members/${memberId}/xp`, { amount: xpAmount });
      get().fetchSpaces();
    } catch (e) { console.error('Failed to give XP', e); }
  },

  addAnnouncement: async (spaceId, text, author, options = {}) => {
    try {
      await apiClient.post(`/spaces/${spaceId}/announcements`, { author, text, type: options.type || 'text' });
      get().fetchSpaces();
      
      const space = get().spaces.find(s => s.id === spaceId);
      if (space) {
        useCommunityStore.getState().addNotification(`New announcement in ${space.name} by ${author}`, 'info');
      }
    } catch (e) { console.error('Failed to add announcement', e); }
  },

  addResource: async (spaceId, name, type, size, url = null) => {
    try {
      await apiClient.post(`/spaces/${spaceId}/resources`, { name, type, size, url });
      get().fetchSpaces();
      
      const space = get().spaces.find(s => s.id === spaceId);
      if (space) {
        useCommunityStore.getState().addNotification(`New resource uploaded in ${space.name}: ${name}`, 'info');
      }
    } catch (e) { console.error('Failed to add resource', e); }
  },

  addChatMessage: async (spaceId, text, sender, isAdvisor = false, options = {}) => {
    try {
      await apiClient.post(`/spaces/${spaceId}/messages`, { sender, text, isAdvisor });
      get().fetchSpaces();
    } catch (e) { console.error('Failed to send chat message', e); }
  },

}));
