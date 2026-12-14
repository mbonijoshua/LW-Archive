(function initializeSupabaseService() {
  const client = window.lifeWordSupabase;

  if (!client) {
    throw new Error('Supabase client is not configured.');
  }

  function requireAssemblyId(id) {
    if (!id || typeof id !== 'string') {
      throw new Error('An assembly id is required.');
    }
  }

  function requireAssembly(assembly) {
    if (!assembly || typeof assembly !== 'object') {
      throw new Error('Assembly data is required.');
    }

    const requiredFields = ['name', 'region', 'division', 'town', 'preacher', 'contact'];
    const missingField = requiredFields.find((field) => {
      return typeof assembly[field] !== 'string' || !assembly[field].trim();
    });

    if (missingField) {
      throw new Error(`Assembly ${missingField} is required.`);
    }
  }

  async function listAssemblies() {
    const { data, error } = await client
      .from('assemblies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async function getAssembly(id) {
    requireAssemblyId(id);

    const { data, error } = await client
      .from('assemblies')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async function createAssembly(assembly) {
    requireAssemblyId(assembly && assembly.id);
    requireAssembly(assembly);

    const { data, error } = await client
      .from('assemblies')
      .insert(assembly)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function updateAssembly(id, changes) {
    requireAssemblyId(id);
    requireAssembly(changes);

    const { data, error } = await client
      .from('assemblies')
      .update(changes)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function deleteAssembly(id) {
    requireAssemblyId(id);

    const { error } = await client
      .from('assemblies')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  window.lifeWordSupabaseService = {
    listAssemblies,
    getAssembly,
    createAssembly,
    updateAssembly,
    deleteAssembly
  };
})();
