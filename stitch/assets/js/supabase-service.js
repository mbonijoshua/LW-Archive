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
    const user = await window.lifeWordAuth.requireUser();
    if (!user) return;

    const { error } = await client
      .from('assemblies')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async function listArchiveFiles(kind, assemblyId) {
    const { data, error } = await client
      .from('archive_files')
      .select('*')
      .eq('kind', kind)
      .eq('assembly_id', assemblyId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((file) => ({
      ...file,
      publicUrl: client.storage.from('archive-media').getPublicUrl(file.object_path).data.publicUrl
    }));
  }

  async function uploadArchiveFile(kind, file, title, assemblyId, details) {
    if (!['photo', 'video', 'audio', 'report'].includes(kind)) {
      throw new Error('Unsupported archive file type.');
    }
    if (!(file instanceof Blob) || !file.size) {
      throw new Error('Choose a non-empty file to upload.');
    }
    const expectedMime = {
      photo: 'image/',
      video: 'video/',
      audio: 'audio/',
      report: 'text/plain'
    }[kind];
    if (expectedMime && (kind === 'report'
      ? file.type.split(';')[0] !== expectedMime
      : !file.type.startsWith(expectedMime))) {
      throw new Error(`Choose a valid ${kind} file.`);
    }
    if (file.size > 50 * 1024 * 1024) {
      throw new Error('Files must be 50 MB or smaller.');
    }
    if (typeof assemblyId !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(assemblyId)) {
      throw new Error('A valid assembly id is required for uploads.');
    }

    const user = await window.lifeWordAuth.requireUser();
    if (!user) return null;

    const safeName = (file.name || `${kind}.txt`)
      .normalize('NFKD')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '') || `${kind}.dat`;
    const objectPath = `${user.id}/${assemblyId}/${kind}/${crypto.randomUUID()}-${safeName}`;
    const contentType = file.type || 'application/octet-stream';
    const { error: uploadError } = await client.storage
      .from('archive-media')
      .upload(objectPath, file, { contentType, upsert: false });

    if (uploadError) throw uploadError;

    const metadata = {
      assembly_id: assemblyId,
      owner_id: user.id,
      kind,
      title: (title || safeName).trim(),
      object_path: objectPath,
      content_type: contentType
    };
    if (details) metadata.details = details;

    const { data, error: metadataError } = await client
      .from('archive_files')
      .insert(metadata)
      .select()
      .single();

    if (metadataError) {
      const { error: cleanupError } = await client.storage
        .from('archive-media')
        .remove([objectPath]);
      if (cleanupError) {
        console.error('Unable to remove uploaded file after metadata failure.', cleanupError);
      }
      throw metadataError;
    }

    return {
      ...data,
      publicUrl: client.storage.from('archive-media').getPublicUrl(objectPath).data.publicUrl
    };
  }

  window.lifeWordSupabaseService = {
    listAssemblies,
    getAssembly,
    createAssembly,
    updateAssembly,
    deleteAssembly,
    listArchiveFiles,
    uploadArchiveFile
  };
})();
