import axios from "axios";

// ---- Déjà existant ----

export async function loadEntity(entityName, filters = {}, properties = '') {
  try {
    const filterStrings = Object.entries(filters).map(
      ([field, value]) => `${field}:=:'${value}'`
    );
    const sqlFilters = filterStrings.join(' and ');

    const response = await axios.get(`/dolibarr/htdocs/api/index.php/${entityName}`, {
      headers: {
        DOLAPIKEY: "VOTRE_CLE_API",
      },
      params: { 
        sqlfilters: sqlFilters,
        properties
      },
    });

    return response.data;
  } catch (error) {
    console.error(`Erreur lors du chargement de ${entityName} :`, error);
    throw error; // ⚡ relance l'erreur pour que l'appelant la gère
  }
}




export async function getById(entity, id) {
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta vraie clé
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.get(
      `/dolibarr/htdocs/api/index.php/${entity}/${id}`,
      { headers }
    );

    if (response.data) {
      return response.data; // retourne tout l'objet
    }

    return null; // non trouvé
  } catch (error) {
    console.error(`Erreur lors de la récupération de l'entité ${entity} avec ID ${id}:`, error);
    return null;
  }
}

// async function getByRef(entity,ref) {
//   const headers = {
//     DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta vraie clé
//     "Content-Type": "application/json",
//   };

//   try {
//     const response = await axios.get(
//       "/dolibarr/htdocs/api/index.php/" + entity,
//       {
//         headers,
//         params: { sqlfilters: `ref:=:'${ref}'` },
//       }
//     );

//     if (response.data && response.data.length > 0) {
//       return response.data[0].id;
//     }

//     return null; // n'existe pas
//   } catch (error) {
//     console.error("Erreur lors de la vérification de la ref :", ref, error);
//     return null;
//   }
// }
async function getByRef(entity, ref) {
  try {
    const results = await loadEntity(entity, { ref:ref }, "id"); // ne récupérer que l'id
    if (results.length > 0) {
      return results[0].id;
    }
    return null; // n'existe pas
  } catch (error) {
    console.error(`Erreur lors de la vérification de la ref ${ref} dans ${entity}:`, error);
    throw error; // relance l'erreur pour que l'appelant puisse la gérer
  }
}


async function getWarehouseIdByRef(ref) {
  return await getByRef("warehouses", ref);
}
async function getProductIdByRef(ref) {
  return await getByRef("products", ref);
}
export async function deleteAll(entity,savedId){
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta vraie clé
    "Content-Type": "application/json",
  };
  try {
          for(let id of savedId){
          console.log("delete id "+id);
          await axios.delete(
      `/dolibarr/htdocs/api/index.php/${entity}/${id}`,
      { headers }
    );
      }
      
  } catch (error) {
          throw new Error("Erreur lors de la suppression des données insérées");
  }
}
async function deleteById(entity,id){
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta vraie clé
    "Content-Type": "application/json",
  };
  try {
          console.log("delete id "+id);
          await axios.delete( `/dolibarr/htdocs/api/index.php/${entity}/${id}`,
      { headers }
    );
      
      
  } catch (error) {
    throw error;
          // throw new Error("Erreur lors de la suppression des données insérées")+error;
  }
}

// ---- Nouvelle fonction ----
async function insertWarehouse(warehouse) {
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta vraie clé
    "Content-Type": "application/json",
  };

  try {
    // Vérifier si la ref existe déjà
    const existingId = await getWarehouseIdByRef(warehouse.ref);
    if (existingId) {
    //   console.log(`⚠️ L'entrepôt ${warehouse.ref} existe déjà (id = ${existingId})`);
      return existingId;
    }

    // Construire le payload
    const payload = {
      ref: warehouse.ref,
      lieu: warehouse.lieu || "",
      label: warehouse.label || "",
      description: warehouse.description || "",
      address: warehouse.address || "",
      zip: warehouse.zip || "",
      town: warehouse.town || "",
      fk_country: warehouse.fk_country || null,
      fk_state: warehouse.fk_state || "",
      default: warehouse.default ? Number(warehouse.default) : 0,
      statut: warehouse.statut ? Number(warehouse.statut) : 1,
      fk_parent: warehouse.fk_parent ? Number(warehouse.fk_parent) : null,
    };

    // Insérer
    const response = await axios.post(
      "/dolibarr/htdocs/api/index.php/warehouses",
      payload,
      { headers }
    );

    console.log(`✅ Entrepôt ${warehouse.ref} inséré avec succès (id = ${response.data})`);
    return response.data;

  } catch (error) {
    console.error("❌ Erreur lors de l'insertion de l'entrepôt :", warehouse.ref, error);
    return null;
  }

}

async function addProduct(product) {
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta clé Dolibarr
    "Content-Type": "application/json",
  };

  // Mapping du champ "nature"
  const natureMap = {
    "Matière première": 0,  // unfinished
    "Produit manufacturé": 1 // finished
  };

  try {
    const payload = {
      ref: product.ref || `PROD-${Date.now()}`,
      label: product.label || "Produit sans nom",
      description: product.description || "",
      type: product.type !== undefined ? product.type : 0,
      price: product.price !== undefined ? Number(product.price) : 0,
      tva_tx: product.tva_tx !== undefined ? Number(product.tva_tx) : 0,
      finished: natureMap[product.nature] ?? 0, // utilise le mapping, par défaut matière première
      status: product.status !== undefined ? product.status : 1,
      fk_default_warehouse: product.fk_default_warehouse || null,
      status_buy: product.status_buy !== undefined ? product.status_buy : 1,
    };

    const response = await axios.post(
      "/dolibarr/htdocs/api/index.php/products",
      payload,
      { headers }
    );

    console.log(`✅ Produit ajouté avec succès (id = ${response.data})`);
    return response.data;

  } catch (error) {
    console.error("❌ Erreur lors de l'ajout du produit :", error);
    throw error.response?.data?.error?.message || "Erreur lors de l'ajout du produit.";
  }
}
async function addStockMovement(movement) {
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta clé Dolibarr
    "Content-Type": "application/json",
  };
// * 0=entrée (augmentation de stock par un transfert de stock manuel/direct, correction ou inventaire),* 1=sortie (diminution de stock après un transfert de stock manuel/direct, correction ou inventaire),* 2=sortie (diminution de stock après un événement commercial comme une vente, un envoi ou une fabrication, ...),* 3=entrée (augmentation de stock après un événement commercial comme un achat, une réception ou une fabrication, ...)* Notez que la quantité doit être > 0 avec 0 ou 3, < 0 avec 1 ou 2.
  try {
    const payload = {
      product_id: movement.product_id,        // ID du produit
      warehouse_id: movement.warehouse_id,    // ID de l'entrepôt
      qty: movement.qty,                      // quantité (positive = entrée, négative = sortie)
      type: movement.type ?? 0,               // 0 = entrée, 1 = sortie, 2/3 = correction
      price: movement.price ?? 0,             // prix unitaire si entrée
      movementlabel: movement.label || "Mouvement stock via API",
      lot: movement.lot || "",
      movementcode: movement.movementcode || "",
      datem: movement.datem || "",            // ex: "2025-08-30"
      dlc: movement.dlc || "",                // Date limite de consommation
      dluo: movement.dluo || "",              // Date limite utilisation optimale
      origin_type: movement.origin_type || "",
      origin_id: movement.origin_id || 0,
    };

    const response = await axios.post(
      "/dolibarr/htdocs/api/index.php/stockmovements",
      payload,
      { headers }
    );

    console.log(`✅ Mouvement de stock ajouté (id = ${response.data})`);
    return response.data;

  } catch (error) {
    console.error("❌ Erreur lors de l'ajout du mouvement de stock :", error.response?.data || error);
    throw error.response?.data?.error?.message || "Erreur lors de l'ajout du mouvement de stock.";
  }
}

// ⚠️ Réutilise ici tes fonctions existantes (insertWarehouse, addProduct, addStockMovement)

async function processRow(row) {
  let warehouseId = null;
  let productId = null;

  try {
    // 1️⃣ Insérer ou récupérer l'entrepôt
    warehouseId = await insertWarehouse({
      ref: row.entrepot,
      label: row.entrepot,
      lieu: "Lieu par défaut",
      statut: 1,
    });

    // 2️⃣ Ajouter le produit
    productId = await addProduct({
      ref: row.produit_ref,
      label: row.produit_nom,
      description: row.produit_nom,
      type: 0, // produit
      nature: row.produit_type,
      price: row.prix_vente ? Number(row.prix_vente) : 0,
      fk_default_warehouse: warehouseId,
    });

    // 3️⃣ Ajouter le stock initial si présent
    await processInitialStock(row, productId, warehouseId);

    return { success: true, productId, warehouseId };

  } catch (error) {
    console.error(`❌ Erreur sur le produit ${row.produit_ref}:`, error);

    // rollback manuel
    if (productId) {
      try {
        await deleteById("products",productId);
        console.log(`🗑 Produit ${productId} supprimé`);
      } catch (delErr) {
        console.error("Erreur lors de la suppression du produit:", delErr);
      }
    }

    if (warehouseId) {
      try {
        await deleteById("warehouses",warehouseId);
        console.log(`🗑 Entrepôt ${warehouseId} supprimé`);
      } catch (delErr) {
        console.error("Erreur lors de la suppression de l'entrepôt:", delErr);
      }
    }

    return { success: false, error };
  }
}


async function processInitialStock(row, productId, warehouseId) {
  const qty = Number(row.stock_initial || 0);
  if (qty <= 0){
   return; // pas de stock initial à traiter
  }

  const prixRevient =
    row.valeur_stock_initial && qty > 0
      ? Number(row.valeur_stock_initial) / qty
      : 0;

  try {
      await addStockMovement({
        product_id: productId,
        warehouse_id: warehouseId,
        qty,
        type: 0, // entrée
        price: prixRevient,
        label: "Stock initial via import CSV",
      });    
  } catch (error) {
    throw error;
  }    

}

export async function processJsonAndInsert(jsonData) {
  const savedIds = [];

  try {
    for (const row of jsonData) {
      const result = await processRow(row); // { success, productId, warehouseId }
      
      if (result.success) {
        savedIds.push(result); 
      } else {
        throw result.error; // force l'arrêt si un produit échoue
      }
    }

    return { success: true, saved: savedIds };

  } catch (err) {
    console.error("❌ Erreur globale, rollback en cours...");

    // rollback manuel
    for (const entry of savedIds) {
      if (entry.productId) {
        try {
          
          await deleteById("products",entry.productId);
        } catch (delErr) {
          console.error("Erreur rollback produit:", delErr);
        }
      }
      if (entry.warehouseId) {
        try {
          await deleteById("warehouses",entry.warehouseId);
        } catch (delErr) {
          console.error("Erreur rollback entrepôt:", delErr);
        }
      }
    }

    return { success: false, error: err };
  }
}

async function parseBomString(bomString) {
  // Découper par "+"
  const parts = bomString.split("+");

  // Comme on va faire des appels asynchrones (getProductIdByRef), on utilise Promise.all
  const lines = await Promise.all(
    parts.map(async item => {
      const match = item.match(/\(([^,]+),([^)]+)\)/);
      if (!match) return null;

      const productRef = match[1].trim(); // ex: "P2"
      const qty = parseFloat(match[2].trim()); // ex: 1

      // Récupérer l'id Dolibarr correspondant à la ref
      let productId = await getProductIdByRef(productRef);
      if (productId === null) {
        throw new Error(`Produit avec ref ${productRef} non trouvé dans la nomenclature.`);  
      }

      return {
        fk_product: productId,  // ✅ ID du produit, pas la ref
        qty: qty
      };
    })
  );

  return lines.filter(line => line !== null);
}
async function addBom(bom) {
  const headers = {
    DOLAPIKEY: "VOTRE_CLE_API", // remplace par ta clé Dolibarr
    "Content-Type": "application/json",
  };
  const natureType = {
    "fabrication": 0,  
    "déassemblage": 1 
  };
  try {
    const payload = {
      ref: bom.ref,                  // Référence de la nomenclature (ex: "BOM1")
      label: bom.label,              // Libellé de la nomenclature
      fk_product: bom.product_id,    // ID du produit fini (PF1, PF2...)
      qty: bom.qty || 1,             // Quantité produite par cette nomenclature
      bomtype: natureType[bom.type] ?? 1, 
      status: 1,                     // Statut (1 = active)
      lines: bom.lines || [],        // Tableau de composants (matières premières)
    };

    const response = await axios.post(
      "http://localhost/dolibarr/htdocs/api/index.php/boms",
      payload,
      { headers }
    );

    console.log(`✅ BOM ajoutée (id = ${response.data})`);
    return response.data;

  } catch (error) {
    console.error("❌ Erreur lors de l'ajout de la BOM :", error.response?.data || error);
    throw error.response?.data?.error?.message || "Erreur lors de l'ajout de la BOM.";
  }
}


async function addBomLinesApi(bomId, compositionsString) {
  var compositions = await parseBomString(compositionsString);
  if (!bomId) throw new Error("bomId est requis");
  if (!Array.isArray(compositions) || compositions.length === 0) return;

  try {
    for (const comp of compositions) {
      await axios.post(`http://localhost/dolibarr/htdocs/api/index.php/boms/${bomId}/lines`, {
        fk_product: comp.fk_product,
        qty: comp.qty
      });
      console.log(`✅ Ligne ajoutée : produit=${comp.fk_product}, qte=${comp.qty}`);
    }
    console.log(`✅ Toutes les lignes ont été ajoutées pour la BOM ${bomId}`);
  } catch (error) {
    console.error("❌ Erreur lors de l'ajout des lignes de BOM :", error.response?.data || error);
    throw error;
  }
}



async function processBomRow(row) {
  let bomId = null;
  try {
    const productId = await getProductIdByRef(row.bom_produit);
    if (!productId) {
      throw new Error(`Produit avec ref ${row.bom_produit} non trouvé pour la BOM ${row.bom_numero}`);
    }
      bomId = await addBom({
      ref: row.bom_numero,
      label: row.bom_libelle,
      product_id: productId,
      qty: row.bom_qte ? Number(row.bom_qte) : 1,
      type: row.bom_type|| "fabrication",
      // lines: parseBomString(row.bom_composition)
    });
    await addBomLinesApi(bomId, row.bom_composition);
    return bomId;  
  } catch (error) {
    if (bomId) {
      try {
        await deleteById("boms",bomId);
        console.log(`🗑 BOM ${bomId} supprimée`)  ;
      } catch (delErr) {
        console.error("Erreur lors de la suppression de la BOM:", delErr);
      }
    }
    throw error;  
  }
  
}
export async function importBom(jsonData) {
  let savedId=[];
  return new Promise(async (resolve, reject) => {
    try {
      for (const row of jsonData) {
        let id=await processBomRow(row); // tu réutilises ta fonction factorisée
        savedId.push(id);
      }
      resolve();
    } catch (err) {
      await deleteAll("boms",savedId);
      savedId=[];
      reject(err);
    }
  });
}



export async function resetData()  {
  try {
    const headers = { DOLAPIKEY: "VOTRE_CLE_API", "Content-Type": "application/json" };
   
         const response= await axios.post(`/dolibarr/htdocs/api/index.php/resetdata`,
         {}, 
         { headers });
          return response.data;
      } catch (error) {
        throw error;
      }
    
}

