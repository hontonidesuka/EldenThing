package game.actor;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttribute;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.displays.Menu;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Ground;
import game.FancyMessage;
import game.actor.attributes.AdditionalAttributes;
import game.attributes.Effect;
import game.attributes.Status;
import game.environment.Puddle;
import game.weapon.intrinsicweapons.BareFist;

/**
 * Class representing the Player.
 * Created by:
 * @author Adrian Kristanto
 * Modified by:
 *
 */
public class Player extends Actor {
    Display display = new Display();
    /**
     * Constructor.
     *
     * @param name        Name to call the player in the UI
     * @param displayChar Character to represent the player in the UI
     * @param hitPoints   Player's starting number of hitpoints
     */
    public Player(String name, char displayChar, int hitPoints, int manaPoints, int strengthPoints) {
        super(name, displayChar, hitPoints);
        this.addCapability(Status.HOSTILE_TO_ENEMY);
        this.addCapability(Effect.BURN);
        this.addCapability(Status.POISANABLE);
        this.addCapability(Status.CAN_ENTER);
        this.setIntrinsicWeapon(new BareFist());
        this.addAttribute(BaseActorAttributes.MANA, new BaseActorAttribute(manaPoints));
        this.addAttribute(AdditionalAttributes.STRENGTH, new BaseActorAttribute(strengthPoints));
    }

    @Override
    public Action playTurn(ActionList actions, Action lastAction, GameMap map, Display display) {
        // Check if player's hp is <0
        if (!this.isConscious()) {
            this.unconscious(this,map);
        }
        // Handle multi-turn Actions
        if (lastAction.getNextAction() != null)
            return lastAction.getNextAction();

        // return/print the console menu
        Menu menu = new Menu(actions);
        display.println("Mana : " + this.getAttribute(BaseActorAttributes.MANA) + "/" +
                this.getAttributeMaximum(BaseActorAttributes.MANA));
        display.println("Strength: " + this.getAttribute(AdditionalAttributes.STRENGTH) + "/" +
                this.getAttributeMaximum(AdditionalAttributes.STRENGTH));
        return menu.showMenu(this, display);
    }

    public String getName(){
        return super.name;
    }

    /**
     * A method for returning the string representation of an actor.
     * It displays the actor's name and its current hit points, along with its maximum health hit points.
     */
    @Override
    public String toString() {
        return name + " (" +
                this.getAttribute(BaseActorAttributes.HEALTH) + "/" +
                this.getAttributeMaximum(BaseActorAttributes.HEALTH) +
                ")";
    }

    @Override
    public String unconscious(Actor actor, GameMap map) {
        map.removeActor(this);
        display.println( this + " met their demise in the hand of " + actor);
        return (FancyMessage.YOU_DIED);
    }
}
