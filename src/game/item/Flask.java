/**
 * This abstract class represents a flask. This flask can have possible healing capabilities
 * depending on the flask being consumed.
 *
 * @author Jasmine Subroto
 */
package game.item;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.items.DropAction;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.items.PickUpAction;

public abstract class Flask extends Item {
    Display display = new Display();
    private int healPoints;
    private int flaskCharges;

    /**
     * Constructor.
     * @param name name of the flask
     * @param displayChar display char for the flask
     * @param portable if flask is portable
     * @param healPoints healPoints for the flask
     * @param flaskCharges total charges a flask has
     */
    public Flask(String name, char displayChar, boolean portable, int healPoints, int flaskCharges){
        super(name, displayChar, portable);
        this.healPoints = healPoints;
        this.flaskCharges = flaskCharges;
    }

    /**
     * Returns a flask's heal points
     * @return heal points
     */
    public int getHealPoints() {
        return healPoints;
    }

    /**
     * Sets flask heal points
     * @param healPoints flask heal points that wants to be modified to
     */
    public void setHealPoints(int healPoints) {
        this.healPoints = healPoints;
    }

    /**
     * Returns flask charges
     * @return amount of flask charges
     */
    public int getFlaskCharges() {
        return flaskCharges;
    }

    /**
     * Sets flask charges
     * @param flaskCharges amount of flask charges that want to be modified to
     */
    public void setFlaskCharges(int flaskCharges) {
        this.flaskCharges = flaskCharges;
    }

    /**
     * Deducts flask charges if amount of flask charges are larger than 0
     * @param points amount of flask charges being deducted
     */
    public void deductFlaskCharges(int points){
        if(this.getFlaskCharges() > 0){
            this.setFlaskCharges(this.getFlaskCharges() - points);
        }
    }

    /**
     * String representation of the flask charges
     * @return String of how many flask charges
     */
    public String toString(){
        return "has " + getFlaskCharges();
    }

    /**
     * Create and return an action to pick this Item up.
     * If this Item is not portable, returns null.
     *
     * @return a new PickUpItemAction if this Item is portable, null otherwise.
     */
    @Override
    public PickUpAction getPickUpAction(Actor actor) {
        if (portable) {
            if (getFlaskCharges() <= 0) {
                display.println("Flask is empty.");
            }
            return new PickUpAction(this);
        }
        return null;
    }

    /**
     * Create and return an action to drop this Item.
     * If this Item is not portable, returns null.
     * @return a new DropItemAction if this Item is portable, null otherwise.
     */
    @Override
    public DropAction getDropAction(Actor actor) {
        if(portable){
            if (getFlaskCharges() <= 0) {
                display.println("Flask is empty.");
            }
            return new DropAction(this);
        }
        return null;
    }

}
