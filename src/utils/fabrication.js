import axios from "axios";
import { getById , loadEntity } from "./import";
import { generateAutoRef } from "./noteUtils";
export async function addFabrication(bomId,quantite) {
        const bom= await getById("boms",bomId);
        
        
      try {
        const autoRef = "FAB-"+ generateAutoRef()+"-"+bomId;
        
        const payload = {
        ref: autoRef, // <- obligatoire
        fk_bom: bomId,
        qty: quantite,
        mrptype: bom.bomtype,
        fk_product: bom.fk_product,
        status: 0

        };
        
        const response= await axios.post("/dolibarr/htdocs/api/index.php/mos", payload, {
          headers: {
            DOLAPIKEY: "VOTRE_CLE_API",
            "Content-Type": "application/json",
          },
        });
        return response.data;

      } catch (error) {
        throw error;
      }
    }
export async function regarderStock(bomId,quantites)
{
    var bom=await getById("boms", bomId);
    var listeProduit= [];
    if (bom.bomtype==0) {
      bom.lines.forEach(element => {
      var product= element.fk_product;
      var quantite = Number(element.qty) *  quantites;
      var apidirina={ product : product,
                      quantite: quantite

      }
        listeProduit.push(apidirina);
      });  
    }
    else{
      var apidirina={ product : bom.fk_product,
                      quantite: bom.qty*quantites

      }
      listeProduit.push(apidirina);
    }
    return listeProduit;
}
export async function getStock(idProduit)
{
  var valiny=0;
  var product=await getById("products", idProduit);
  valiny = product.stock_reel;

  return valiny;
}
export async function stockValide(bomId,quantites)
{
  listeProduit= regarderStock(bomId,quantites);
  var valiny = true;
  listeProduit.lines.forEach(element => {
    var stock= getStock(element.product);
    if (stock<element.quantite) {
      valiny= false;
    }

  });
  return valiny; 

}
export async function validateMO(moId) {
      try {
        const headers = { DOLAPIKEY: "VOTRE_CLE_API", "Content-Type": "application/json" };
        await axios.put(`/dolibarr/htdocs/api/index.php/mos/${moId}`, { status: 1 }, { headers });
        
        return true;
        
      } catch (error) {
        console.error("Erreur lors de la validation de la MO :", error);
        throw error;
      }
}

export async function produceAndConsume(moId,fabRef)  {
  try {
    const headers = { DOLAPIKEY: "VOTRE_CLE_API", "Content-Type": "application/json" };
    const payload = {
            inventorylabel: `Production MO ${moId}-${fabRef}` ,
            inventorycode: `MO-${moId}-${Date.now()}` // code unique pour le mouvement

    };
         const response= await axios.post(`/dolibarr/htdocs/api/index.php/mos/${moId}/produceandconsumeall`,
         payload, 
         { headers });
          return true;
      } catch (error) {
        throw error;
      }
    
}