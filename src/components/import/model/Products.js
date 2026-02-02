import ProductService from "../service/products/ProductService";
export default class Products{
    constructor(primaryKey="ref",api="products",ref="",label="",finished="",fk_default_warehouse="",stock="",price="",sale=1,purchase=1,valeur_stock_initial=0){
       this.api=api;
        this.ref=ref;
        this.label=label;
        this.finished=finished;
        this.fk_default_warehouse=fk_default_warehouse;
        this.stock=stock;   
        this.price=price;
        this.primaryKey=primaryKey;
        this.sale=sale;
        this.purchase=purchase;
        this.valeur_stock_initial=valeur_stock_initial;
    }
    
    Empty(jsonList){
        return ProductService.Empty(jsonList);
    }

}
