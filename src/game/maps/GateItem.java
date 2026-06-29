/**
 * A class representing a gate that will allow the player
 * to move to different locations
 *
 * @author Jasmine Subroto
 */
package game.maps;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;

import java.util.List;

/**
 * A class that represents the gate
 * Created by:
 * @author Jasmine Subroto
 * Modified by: Clarisse Tandra
 *
 */
public class GateItem extends Item {
    private ActionList gateAction;

    /**
     * Constructor
     * @param name
     * @param displayChar
     * @param portable
     */
    public GateItem(String name, char displayChar, boolean portable){
        super(name, displayChar, portable);
    }

    /**
     * method to add a set of ActionList that will be passed through in the gate,
     * displaying the gate options in the menu
     * @param newAction
     */
    public void addSampleAction(ActionList newAction){
        this.gateAction = newAction;
    }

    /**
     * allowable actions a gate is able to do
     * @param location the location of the ground on which the item lies
     * @return a list of actions for gate
     */
    @Override
    public ActionList allowableActions(Location location) {
        ActionList actions = super.allowableActions(location);
        actions.add(gateAction);
        return actions;
    }
}
